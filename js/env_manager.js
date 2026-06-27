window.GrafanaApp = window.GrafanaApp || {};

window.GrafanaApp.envManager = {
  renderEnvironments: (envsList, queryEnvInput, callback) => {
    chrome.storage.local.get(['environments'], (result) => {
      const envs = result.environments || [];
      envsList.innerHTML = '';
      queryEnvInput.innerHTML = '<option value="">Selecciona un entorno...</option>';
      
      envs.forEach(env => {
        // Render in List
        const div = document.createElement('div');
        div.className = 'card';
        div.style.padding = '8px';
        div.style.marginBottom = '5px';
        div.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${env.name}</strong>
            <button class="delete-icon" data-id="${env.id}">✖</button>
          </div>
          <div style="font-size: 10px; color: #7b838b;">${env.url}</div>
        `;
        div.querySelector('.delete-icon').addEventListener('click', () => window.GrafanaApp.envManager.deleteEnvironment(env.id, callback));
        envsList.appendChild(div);

        // Populate in Add Query
        const option = document.createElement('option');
        option.value = env.id;
        option.textContent = env.name;
        queryEnvInput.appendChild(option);
      });
      if (envs.length > 0) {
        queryEnvInput.value = envs[0].id;
        queryEnvInput.dispatchEvent(new Event('change'));
      }
    });
  },

  deleteEnvironment: (id, callback) => {
    chrome.storage.local.get(['environments', 'dashboards'], (result) => {
      const environments = (result.environments || []).filter(e => e.id != id);
      const dashboards = (result.dashboards || []).filter(d => d.envId != id);
      chrome.storage.local.set({ environments, dashboards }, () => {
        if (callback) callback();
      });
    });
  },

  migrateStorage: (callback) => {
    chrome.storage.local.get(['grafanaUrl', 'grafanaToken', 'environments'], (result) => {
      if (result.grafanaUrl && result.grafanaToken && !result.environments) {
        const newEnv = {
          id: Date.now(),
          name: 'Grafana Principal',
          url: result.grafanaUrl,
          token: result.grafanaToken
        };
        chrome.storage.local.set({ environments: [newEnv] }, () => {
          chrome.storage.local.remove(['grafanaUrl', 'grafanaToken']);
          if (callback) callback();
        });
      }
    });
  }
};
