window.GrafanaApp = window.GrafanaApp || {};

window.GrafanaApp.dashboardManager = {
  createDashboardCard: (dash) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="dash-header">
        <div>
          <span class="dash-title">${dash.name}</span>
          <span style="font-size: 10px; color: #7b838b; margin-left: 5px;">(DS: ${dash.ds} - ${dash.type || 'timeseries'})</span>
        </div>
        <button class="delete-icon" data-id="${dash.id}">✖</button>
      </div>
      <canvas id="chart-${dash.id}" style="width: 100%; height: ${dash.type === 'timeseries' ? '120px' : '80px'};"></canvas>
    `;

    card.querySelector('.delete-icon').addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-id');
      window.GrafanaApp.dashboardManager.deleteDashboard(id);
    });

    return card;
  },

  deleteDashboard: (id) => {
    chrome.storage.local.get(['dashboards'], (result) => {
      const dashboards = (result.dashboards || []).filter(d => d.id != id);
      chrome.storage.local.set({ dashboards }, () => {
        window.GrafanaApp.init();
      });
    });
  },

  renderAllDashboards: (dashboards, environments, dashboardsContainer) => {
    dashboardsContainer.innerHTML = '';
    dashboards.forEach(dash => {
      const card = window.GrafanaApp.dashboardManager.createDashboardCard(dash);
      dashboardsContainer.appendChild(card);
      
      const env = environments.find(e => e.id == dash.envId);
      if (env) {
        window.GrafanaApp.api.fetchAndRenderMetric(dash, env, card.querySelector('canvas'));
      } else {
        const ctx = card.querySelector('canvas').getContext('2d');
        ctx.fillStyle = '#ff4a4a';
        ctx.font = '10px sans-serif';
        ctx.fillText("Error: Entorno no encontrado", 10, 50);
      }
    });
  }
};
