document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const elements = {
    views: {
      config: document.getElementById('view-config'),
      dashboards: document.getElementById('view-dashboards'),
      addQuery: document.getElementById('view-add-query')
    },
    configStatus: document.getElementById('config-status'),
    dashboardsContainer: document.getElementById('dashboards-container'),
    btnGoAdd: document.getElementById('btn-go-add'),
    btnGlobalSettings: document.getElementById('btn-global-settings'),
    envNameInput: document.getElementById('env-name'),
    envUrlInput: document.getElementById('env-url'),
    envTokenInput: document.getElementById('env-token'),
    btnSaveEnv: document.getElementById('btn-save-env'),
    envsList: document.getElementById('environments-list'),
    queryEnvInput: document.getElementById('query-env'),
    queryNameInput: document.getElementById('query-name'),
    queryDsInput: document.getElementById('query-ds'),
    queryStringInput: document.getElementById('query-string'),
    btnSaveQuery: document.getElementById('btn-save-query'),
    btnCancelQuery: document.getElementById('btn-cancel-query'),
    queryTypeInput: document.getElementById('query-type')
  };

  // State
  function showView(viewId) {
    Object.values(elements.views).forEach(v => v.classList.add('hidden'));
    elements.views[viewId].classList.remove('hidden');
  }

  // --- Initialization ---
  window.GrafanaApp.init = () => {
    chrome.storage.local.get(['environments', 'dashboards'], (result) => {
      if (result.environments && result.environments.length > 0) {
        window.GrafanaApp.envManager.renderEnvironments(elements.envsList, elements.queryEnvInput, window.GrafanaApp.init);
        if (result.dashboards && result.dashboards.length > 0) {
          window.GrafanaApp.dashboardManager.renderAllDashboards(result.dashboards, result.environments, elements.dashboardsContainer);
          showView('dashboards');
        } else {
          showView('dashboards'); 
          elements.dashboardsContainer.innerHTML = '<p style="text-align:center; color:#7b838b;">No hay dashboards. Haz clic en + Nuevo.</p>';
        }
      } else {
        showView('config');
        window.GrafanaApp.envManager.migrateStorage(window.GrafanaApp.init); 
      }
    });
  };

  // --- Events ---
  elements.btnGoAdd.addEventListener('click', () => {
    showView('addQuery');
  });

  document.getElementById('btn-back-config').addEventListener('click', () => {
    showView('dashboards');
  });

  elements.btnGlobalSettings.addEventListener('click', () => {
    showView('config');
    window.GrafanaApp.envManager.renderEnvironments(elements.envsList, elements.queryEnvInput, window.GrafanaApp.init);
  });

  elements.btnSaveEnv.addEventListener('click', () => {
    const name = elements.envNameInput.value.trim();
    const url = elements.envUrlInput.value.trim();
    const token = elements.envTokenInput.value.trim();

    if (name && url && token) {
      chrome.storage.local.get(['environments'], (result) => {
        const environments = result.environments || [];
        environments.push({ id: Date.now(), name, url, token });
        chrome.storage.local.set({ environments }, () => {
          elements.envNameInput.value = '';
          elements.envUrlInput.value = '';
          elements.envTokenInput.value = '';
          window.GrafanaApp.envManager.renderEnvironments(elements.envsList, elements.queryEnvInput, window.GrafanaApp.init);
        });
      });
    } else {
      alert('Completa todos los campos.');
    }
  });

  elements.queryEnvInput.addEventListener('change', () => {
    const envId = elements.queryEnvInput.value;
    if (envId) {
      chrome.storage.local.get(['environments'], (result) => {
        window.GrafanaApp.api.loadDataSources(envId, result.environments, elements.queryDsInput);
      });
    } else {
      elements.queryDsInput.innerHTML = '<option value="">Selecciona un entorno primero...</option>';
    }
  });

  elements.btnSaveQuery.addEventListener('click', () => {
    const name = elements.queryNameInput.value.trim();
    const envId = elements.queryEnvInput.value;
    const ds = elements.queryDsInput.value.trim();
    const query = elements.queryStringInput.value.trim();
    const type = elements.queryTypeInput.value;

    if (name && query && envId && ds) {
      chrome.storage.local.get(['dashboards'], (result) => {
        const dashboards = (result.dashboards || []);
        const dsOption = document.querySelector('#query-ds option:checked');
        const dsType = dsOption.textContent.toLowerCase().includes('newrelic') ? 'newrelic' : 'prometheus';

        const newDash = {
          id: Date.now(),
          name,
          envId,
          ds,
          dsType,
          query,
          type
        };
        dashboards.push(newDash);
        chrome.storage.local.set({ dashboards }, () => {
          elements.queryNameInput.value = '';
          elements.queryStringInput.value = '';
          window.GrafanaApp.init();
          showView('dashboards');
        });
      });
    } else {
      alert('Por favor, completa todos los campos.');
    }
  });

  elements.btnCancelQuery.addEventListener('click', () => {
    showView('dashboards');
  });

  // Start
  window.GrafanaApp.init();
});
