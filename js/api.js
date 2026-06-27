window.GrafanaApp = window.GrafanaApp || {};

window.GrafanaApp.api = {
  loadDataSources: (envId, envs, queryDsInput) => {
    const env = (envs || []).find(e => e.id == envId);
    if (!env) return;

    queryDsInput.innerHTML = '<option value="">Cargando data sources...</option>';
    const baseUrl = env.url.endsWith('/') ? env.url.slice(0, -1) : env.url;

    fetch(`${baseUrl}/api/datasources`, {
      headers: { 'Authorization': `Bearer ${env.token}` }
    })
    .then(res => res.json())
    .then(datasources => {
      queryDsInput.innerHTML = '';
      datasources.forEach(ds => {
        const option = document.createElement('option');
        option.value = ds.uid ? `uid/${ds.uid}` : ds.id;
        option.textContent = `${ds.name} (${ds.type})`;
        queryDsInput.appendChild(option);
      });
    })
    .catch(err => {
      queryDsInput.innerHTML = `<option value="">Error al cargar</option>`;
    });
  },

  fetchAndRenderMetric: (dash, env, canvas) => {
    const baseUrl = env.url.endsWith('/') ? env.url.slice(0, -1) : env.url;

    if (dash.dsType === 'newrelic') {
      fetch(`${baseUrl}/api/ds/query?alejadro`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          queries: [{
            refId: "A",
            datasource: { 
              type: 'grafana-newrelic-datasource', 
              uid: dash.ds.replace('uid/', '') 
            },
            queryType: 'nrql',
            queryText: dash.query, // <-- CORREGIDO: camelCase
            format: 'time_series'
          }],
          from: "now-1h", // <-- CORREGIDO: Strings nativos de Grafana
          to: "now"       // <-- CORREGIDO: Strings nativos de Grafana
        })
      })
      .then(res => res.json())
      .then(json => {
        console.log("Respuesta New Relic:", json);
        
        // NOTA PARA CHART.JS:
        // Aquí tendrás que navegar el JSON de respuesta. 
        // Normalmente los datos vienen en json.results.A.frames[0].data.values
        // Una vez extraídos, se los pasas a window.GrafanaApp.vizEngine
      })
      .catch(err => {
        console.error("Error New Relic:", err);
      });
    } else {
      const now = Math.floor(Date.now() / 1000);
      const range = 3600; // 1 hora por defecto
      const start = now - range;
      
      const apiUrl = `${baseUrl}/api/datasources/proxy/${dash.ds}/api/v1/query_range?query=${encodeURIComponent(dash.query)}&start=${start}&end=${now}&step=60`;

      fetch(apiUrl, {
        headers: { 'Authorization': `Bearer ${env.token}` }
      })
      .then(res => res.json())
      .then(json => {
        if (json.data && json.data.result && json.data.result.length > 0) {
          const type = dash.type || 'timeseries';
          
          if (type === 'timeseries') {
            const matrixValues = json.data.result[0].values;
            const data = matrixValues.map(v => parseFloat(v[1]));
            const labels = matrixValues.map(v => {
              const date = new Date(v[0] * 1000);
              return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
            });
            window.GrafanaApp.vizEngine.renderNativeChart(canvas, data, labels);
          } else if (type === 'stat') {
            const lastValue = parseFloat(json.data.result[0].values[json.data.result[0].values.length - 1][1]);
            window.GrafanaApp.vizEngine.renderStat(canvas, lastValue);
          } else if (type === 'gauge') {
            const lastValue = parseFloat(json.data.result[0].values[json.data.result[0].values.length - 1][1]);
            window.GrafanaApp.vizEngine.renderGauge(canvas, lastValue);
          }
        } else {
          throw new Error('Sin datos');
        }
      })
      .catch(err => {
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ff4a4a';
        ctx.font = '10px sans-serif';
        ctx.fillText("Error: " + err.message, 10, 50);
      });
    }
  }
};
