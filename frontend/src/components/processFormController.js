angular.module('bpApp')
.controller('ProcessFormController', ['ApiService', '$routeParams', '$location', function(ApiService, $routeParams, $location) {
  var vm = this;
  
  vm.process = {
    name: '',
    description: '',
    status: 'active'
  };
  vm.isEdit = false;
  vm.loading = false;
  vm.error = null;
  vm.title = 'Nuevo Proceso';
  
  vm.saveProcess = saveProcess;
  vm.cancel = cancel;
  
  init();
  
  function init() {
    if ($routeParams.id) {
      vm.isEdit = true;
      vm.title = 'Editar Proceso';
      loadProcess($routeParams.id);
    }
  }
  
  function loadProcess(processId) {
    vm.loading = true;
    vm.error = null;
    
    ApiService.getProcessById(processId)
      .then(function(response) {
        vm.process = {
          name: response.data.name,
          description: response.data.description,
          status: response.data.status
        };
        vm.loading = false;
      })
      .catch(function(error) {
        vm.error = error.message || 'Error loading process';
        vm.loading = false;
        console.error('Error loading process:', error);
      });
  }
  
  function saveProcess() {
    if (!vm.process.name) {
      alert('El nombre del proceso es requerido');
      return;
    }
    
    vm.loading = true;
    vm.error = null;
    
    var savePromise;
    
    if (vm.isEdit) {
      savePromise = ApiService.updateProcess($routeParams.id, vm.process);
    } else {
      savePromise = ApiService.createProcess(vm.process);
    }
    
    savePromise
      .then(function(response) {
        alert(vm.isEdit ? 'Proceso actualizado exitosamente' : 'Proceso creado exitosamente');
        $location.path('/');
      })
      .catch(function(error) {
        vm.error = error.message || 'Error saving process';
        vm.loading = false;
        alert('Error guardando el proceso: ' + vm.error);
        console.error('Error saving process:', error);
      });
  }
  
  function cancel() {
    $location.path('/');
  }
  
}]);