angular.module('bpApp')
.service('ApiService', ['$http', 'API_CONFIG', function($http, API_CONFIG) {
  
  var baseUrl = API_CONFIG.baseUrl + API_CONFIG.endpoints.processes;
  
  function handleError(error) {
    console.error('API Error:', error);
    var message = 'Error de comunicación con el servidor';
    if (error.data && error.data.message) {
      message = error.data.message;
    }
    throw new Error(message);
  }
  
  this.getAllProcesses = function() {
    return $http.get(baseUrl)
      .then(function(response) {
        return response.data;
      })
      .catch(handleError);
  };
  
  this.getProcessById = function(id) {
    return $http.get(baseUrl + '/' + id)
      .then(function(response) {
        return response.data;
      })
      .catch(handleError);
  };
  
  this.createProcess = function(processData) {
    return $http.post(baseUrl, processData)
      .then(function(response) {
        return response.data;
      })
      .catch(handleError);
  };
  
  this.updateProcess = function(id, processData) {
    return $http.put(baseUrl + '/' + id, processData)
      .then(function(response) {
        return response.data;
      })
      .catch(handleError);
  };
  
  this.deleteProcess = function(id) {
    return $http.delete(baseUrl + '/' + id)
      .then(function(response) {
        return response.data;
      })
      .catch(handleError);
  };
  
  this.addStep = function(processId, stepData) {
    return $http.post(baseUrl + '/' + processId + '/steps', stepData)
      .then(function(response) {
        return response.data;
      })
      .catch(handleError);
  };
  
  this.updateStepStatus = function(stepId, status) {
    return $http.put(baseUrl + '/steps/' + stepId + '/status', { status: status })
      .then(function(response) {
        return response.data;
      })
      .catch(handleError);
  };
  
  this.getProcessHistory = function(processId) {
    return $http.get(baseUrl + '/' + processId + '/history')
      .then(function(response) {
        return response.data;
      })
      .catch(handleError);
  };
  
  this.validateBlockchain = function() {
    return $http.get(baseUrl + '/blockchain/validate')
      .then(function(response) {
        return response.data;
      })
      .catch(handleError);
  };
  
}]);