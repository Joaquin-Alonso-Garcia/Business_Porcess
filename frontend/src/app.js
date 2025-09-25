angular.module('bpApp', ['ngRoute'])

.config(['$routeProvider', '$locationProvider', function($routeProvider, $locationProvider) {
  $routeProvider
    .when('/', {
      templateUrl: 'src/views/process-list.html',
      controller: 'ProcessListController',
      controllerAs: 'vm'
    })
    .when('/new', {
      templateUrl: 'src/views/process-form.html',
      controller: 'ProcessFormController',
      controllerAs: 'vm'
    })
    .when('/edit/:id', {
      templateUrl: 'src/views/process-form.html',
      controller: 'ProcessFormController',
      controllerAs: 'vm'
    })
    .when('/process/:id', {
      templateUrl: 'src/views/process-detail.html',
      controller: 'ProcessDetailController',
      controllerAs: 'vm'
    })
    .when('/process/:id/history', {
      templateUrl: 'src/views/process-history.html',
      controller: 'HistoryController',
      controllerAs: 'vm'
    })
    .otherwise({
      redirectTo: '/'
    });
}])

.constant('API_CONFIG', {
  baseUrl: 'http://localhost:3000/api',
  endpoints: {
    processes: '/processes',
    blockchain: '/processes/blockchain'
  }
})

.run(['$rootScope', function($rootScope) {
  $rootScope.appName = 'Business Process Tracker';
  
  $rootScope.$on('$routeChangeError', function(event, current, previous, rejection) {
    console.error('Route change error:', rejection);
    alert('Error loading page: ' + rejection);
  });
}]);