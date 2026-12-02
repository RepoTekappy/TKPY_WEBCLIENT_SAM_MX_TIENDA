prismApp.controller("BusquedaActualizacionesCtrl", ["alertService","$http", "$scope", "$window", "$q", "DocumentPersistedData", "ExternalDataService", "ModelService", "$state", "$stateParams", "$timeout", "$log", "NotificationService", "PrismUtilities", "prismSessionInfo", "$rootScope", "Toast", "modalService",
function (alertService,$http, $scope, $window, $q, DocumentPersistedData, ExternalDataService, ModelService, $state, $stateParams, $timeout, $log, NotificationService, PrismUtilities, o, e, Toast, modalService) {

    var deferred = $q.defer();

    $scope.escanerArchivo = async function (){
        var reqSettings = {
            url: "/api-tekappy/Api.php?url=existeArchivo",
            method: "POST",
            dataType: "json",
            contentType: 'application/json',
            headers: {
                "accept": "application/json; charset=utf-8;"
            }
        };
                
        var respuesta = await $http(reqSettings);

        return respuesta;
    }

    $scope.consultarActualizaciones = async function () {
        try {
            var existeArchivo = await $scope.escanerArchivo();

            if(existeArchivo.data.msg === "Existe") {
                NotificationService.ajaxLoader("Actualizando el sistema", 'Espere unos minutos... Al finalizar se cerrara el navegador y debera iniciar Prism');
                while (existeArchivo.data.msg === "Existe") {
                    console.log("El archivo aún existe...");

                    // espera 1 segundo
                    await new Promise(resolve => setTimeout(resolve, 1000));

                    // vuelve a consultar
                    existeArchivo = await $scope.escanerArchivo();
                }
                $timeout(function() {
                    $(".modal").remove();
                    $(".modal-backdrop").remove();
                }, 200); 

            }else{
                NotificationService.ajaxLoader("Buscando actualizaciones", 'Espere unos segundos...');
                var reqSettings = {
                    url: "/api-tekappy/Api.php?url=consultarVersion",
                    method: "POST",
                    dataType: "json",
                    contentType: 'application/json',
                    params: {
                        "sbs_no" : JSON.parse(sessionStorage.getItem('session')).subsidiarynumber,
                        "store_no":  JSON.parse(sessionStorage.getItem('session')).storenumber 
                    },
                    headers: {
                        "accept": "application/json; charset=utf-8;"
                    }
                };
                        
                var respuesta = await $http(reqSettings);

                $timeout(function() {
                    $(".modal").remove();
                    $(".modal-backdrop").remove();
                }, 200); 

                var arreglo_respuesta = respuesta.data;
                        
                if(arreglo_respuesta.message){
                    console.log("TODO OK");
                }else{
                    if(arreglo_respuesta.msg){
                        console.log("TODO OK");
                    }else{
                        var modalOptions = {
                            headerText: "Cambio de versión",
                            bodyText: "Se detecto nueva versión del sistema",
                            actionButtonText: "Actualizar",
                            closeButtonText: "Continuar (Sin actualizar)"
                        };

                        await new Promise(resolve => setTimeout(resolve, 500));
                        var confirm = await modalService.showModal({}, modalOptions)

                        var acusar = false;
                        var mensaje = "";
                        if (confirm !== "Si") {
                            mensaje = "Selecciono continuar (sin actualizar)";
                        }else{
                            var modalOptions = {
                                headerText: "Confirmar actualización",
                                bodyText: "La actualización puede tardar unos minutos. Al finalizar se cerraran las pestañas del navegador y debera iniciar Prism manualmente",
                                actionButtonText: "Actualizar",
                                closeButtonText: "Cancelar"
                            };

                            await new Promise(resolve => setTimeout(resolve, 500));
                            var confirm = await modalService.showModal({}, modalOptions)
                            if(confirm == "Si"){
                                mensaje = "Selecciono actualizar";
                                acusar = true;
                            }else{
                                mensaje = "Selecciono cancelar en el modal de confirmación";
                            }
                            
                        }

                        var reqSettings = {
                            url: "/api-tekappy/Api.php?url=registrarOpcUpdate",
                            method: "POST",
                            dataType: "json",
                            contentType: 'application/json',
                            params: {
                                "acusar" : acusar,
                                "mensaje":  mensaje
                            },
                            headers: {
                                "accept": "application/json; charset=utf-8;"
                            }
                        };
                                
                        var respuesta = await $http(reqSettings);

                        if(acusar){
                            window.location.reload();   
                        }
                    }
                    
                }  
            }

        } catch (error) {
            $timeout(function() {
                $(".modal").remove();
                $(".modal-backdrop").remove();
            }, 200); 
        }
    }
}])
 