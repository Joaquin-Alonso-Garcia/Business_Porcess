angular.module('bpApp')
.controller('ProcessListController', ['ApiService', '$location', function(ApiService, $location) {
  var vm = this;
  
  vm.processes = [];
  vm.loading = true;
  vm.error = null;
  
  vm.loadProcesses = loadProcesses;
  vm.editProcess = editProcess;
  vm.viewProcess = viewProcess;
  vm.deleteProcess = deleteProcess;
  vm.newProcess = newProcess;
  
  init();
  
  function init() {
    loadProcesses();
  }
  
  function loadProcesses() {
    vm.loading = true;
    vm.error = null;
    
    ApiService.getAllProcesses()
      .then(function(response) {
        vm.processes = response.data || [];
        vm.loading = false;
      })
      .catch(function(error) {
        vm.error = error.message || 'Error loading processes';
        vm.loading = false;
        console.error('Error loading processes:', error);
      });
  }
  
  function editProcess(processId) {
    $location.path('/edit/' + processId);
  }
  
  function viewProcess(processId) {
    $location.path('/process/' + processId);
  }
  
  function newProcess() {
    $location.path('/new');
  }
  
  function deleteProcess(processId) {
    if (!confirm('¿Está seguro de que desea eliminar este proceso?')) {
      return;
    }
    
    ApiService.deleteProcess(processId)
      .then(function(response) {
        alert('Proceso eliminado exitosamente');
        loadProcesses(); // Reload the list
      })
      .catch(function(error) {
        alert('Error eliminando el proceso: ' + error.message);
        console.error('Error deleting process:', error);
      });
  }
  
}])

.controller('ProcessDetailController', ['ApiService', '$routeParams', '$location', function(ApiService, $routeParams, $location) {
  var vm = this;
  
  vm.process = null;
  vm.loading = true;
  vm.error = null;
  vm.newStep = {
    step_number: 1,
    step_name: '',
    description: ''
  };
  
  vm.loadProcess = loadProcess;
  vm.addStep = addStep;
  vm.updateStepStatus = updateStepStatus;
  vm.viewHistory = viewHistory;
  vm.editProcess = editProcess;
  
  init();
  
  function init() {
    if ($routeParams.id) {
      loadProcess($routeParams.id);
    }
  }
  
  function loadProcess(processId) {
    vm.loading = true;
    vm.error = null;
    
    ApiService.getProcessById(processId)
      .then(function(response) {
        vm.process = response.data;
        vm.loading = false;
        
        if (vm.process.steps && vm.process.steps.length > 0) {
          var maxStep = Math.max.apply(Math, vm.process.steps.map(function(s) { return s.step_number; }));
          vm.newStep.step_number = maxStep + 1;
        }
      })
      .catch(function(error) {
        vm.error = error.message || 'Error loading process';
        vm.loading = false;
        console.error('Error loading process:', error);
      });
  }
  
  function addStep() {
    if (!vm.newStep.step_name) {
      alert('El nombre del paso es requerido');
      return;
    }
    
    ApiService.addStep(vm.process.id, vm.newStep)
      .then(function(response) {
        alert('Paso agregado exitosamente');
        loadProcess(vm.process.id); // Reload to show new step
        
        vm.newStep = {
          step_number: vm.newStep.step_number + 1,
          step_name: '',
          description: ''
        };
      })
      .catch(function(error) {
        alert('Error agregando el paso: ' + error.message);
        console.error('Error adding step:', error);
      });
  }
  
  function updateStepStatus(stepId, newStatus) {
    ApiService.updateStepStatus(stepId, newStatus)
      .then(function(response) {
        alert('Estado del paso actualizado exitosamente');
        loadProcess(vm.process.id); // Reload to show updated status
      })
      .catch(function(error) {
        alert('Error actualizando el estado: ' + error.message);
        console.error('Error updating step status:', error);
      });
  }
  
  function viewHistory() {
    $location.path('/process/' + vm.process.id + '/history');
  }
  
  function editProcess() {
    $location.path('/edit/' + vm.process.id);
  }
  
}]);