angular.module('bpApp')
.controller('HistoryController', ['ApiService', '$routeParams', '$location', function(ApiService, $routeParams, $location) {
  var vm = this;
  
  vm.history = [];
  vm.blockchainValidation = null;
  vm.loading = true;
  vm.error = null;
  vm.processId = $routeParams.id;
  
  vm.loadHistory = loadHistory;
  vm.validateBlockchain = validateBlockchain;
  vm.goBack = goBack;
  vm.formatDate = formatDate;
  vm.getActionIcon = getActionIcon;
  vm.getActionClass = getActionClass;
  
  init();
  
  function init() {
    if (vm.processId) {
      loadHistory();
    }
  }
  
  function loadHistory() {
    vm.loading = true;
    vm.error = null;
    
    ApiService.getProcessHistory(vm.processId)
      .then(function(response) {
        vm.history = response.data || [];
        vm.loading = false;
        
        validateBlockchain();
      })
      .catch(function(error) {
        vm.error = error.message || 'Error loading history';
        vm.loading = false;
        console.error('Error loading history:', error);
      });
  }
  
  function validateBlockchain() {
    ApiService.validateBlockchain()
      .then(function(response) {
        vm.blockchainValidation = response.data;
      })
      .catch(function(error) {
        console.error('Error validating blockchain:', error);
        vm.blockchainValidation = {
          valid: false,
          message: 'Error validating blockchain: ' + error.message
        };
      });
  }
  
  function goBack() {
    $location.path('/process/' + vm.processId);
  }
  
  function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    var date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }
  
  function getActionIcon(action) {
    var icons = {
      'CREATE_PROCESS': '📋',
      'UPDATE_PROCESS': '✏️',
      'DELETE_PROCESS': '🗑️',
      'CREATE_STEP': '➕',
      'UPDATE_STEP_STATUS': '🔄'
    };
    return icons[action] || '📝';
  }
  
  function getActionClass(action) {
    var classes = {
      'CREATE_PROCESS': 'action-create',
      'UPDATE_PROCESS': 'action-update',
      'DELETE_PROCESS': 'action-delete',
      'CREATE_STEP': 'action-create',
      'UPDATE_STEP_STATUS': 'action-update'
    };
    return classes[action] || 'action-default';
  }
  
}]);