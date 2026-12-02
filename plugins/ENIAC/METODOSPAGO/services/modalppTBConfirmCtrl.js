window.angular.module('prismPluginsEniac.service.modalppTBConfirmCtrl', [])
    .service('modalppTBConfirmService', ['$uibModal', '$q', '$http',
        function ($uibModal, $q, $uibModalInstance, $http) {

            var modalDefaults = {
                backdrop: true,
                keyboard: true,
                modalFade: true,
                templateUrl: '/customizations/template/Modal/ppTBConfirmModal.htm'
            };

            var modalOptions = {
                closeButtonText: 'Cancelar',
                actionButtonText: 'Continuar',
                headerText: 'Ingresar Codigo de referencia',
                DocType: [],
                errorValidacion: '',
                numOperReq:false
            };
            var Lst = {};

            this.showModal = function (customModalDefaults, customModalOptions, http, authCode, ResourceNotificationService, NotificationService) {
                if (!customModalDefaults) customModalDefaults = {};
                customModalDefaults.backdrop = 'static';
                return this.show(customModalDefaults, customModalOptions, http, authCode);
            };
            this.show = function (customModalDefaults, customModalOptions, http, authCode, ResourceNotificationService, NotificationService) {
                //Create temp objects to work with since we're in a singleton service
                var tempModalDefaults = {};
                var tempModalOptions = {};
                //Map angular-ui modal custom defaults to modal defaults defined in service
                angular.extend(tempModalDefaults, modalDefaults, customModalDefaults);

                //Map modal.html $scope custom properties to defaults defined in service
                angular.extend(tempModalOptions, modalOptions, customModalOptions);

                if (!tempModalDefaults.controller) {
                    tempModalDefaults.controller = function ($scope, $uibModalInstance) {
                        $scope.modalOptions = tempModalOptions;
                        $scope.pptipoProcesamientoAn = 'ManualAn';
                        $scope.modalOptions.ok = function (ppTipoProcesamientoAn, ppNumeroOperacion) {
                            numOperReq=false;
                            if (ppTipoProcesamientoAn != undefined) {
                                if (ppNumeroOperacion != undefined)
                                    $uibModalInstance.close('Si;' + ppTipoProcesamientoAn + ";" + ppNumeroOperacion);
                                else
                                if (ppTipoProcesamientoAn == "IntegradoAn"){
                                    //LLamado a SMART para la cancelación
                                    var reqSettings = {
                                        url: "/api-arpis/Api.php?url=sendCancelacionAProxy",
                                        method: "POST",
                                        dataType: "json",
                                        contentType: 'application/json',
                                        params: {
                                            "refValue": "" + authCode + "",
                                        },
                                        headers: {
                                            "accept": "application/json; charset=utf-8;",
                                            "Access-Control-Allow-Origin": "*"
                                        }
                                    };
                            
                                
                                    http(reqSettings).then(function (response) {
                                        console.log("Respuesta Cancelacion");
                                        try{
                                            console.log(response);
                                                var payment = angular.fromJson(response.data);
                                                if(payment.estado == "ok"){
                                                    var jsonRespuesta = angular.fromJson(payment.msg);
                                                    if(jsonRespuesta.error){
                                                        document.getElementById("msgErrorAnularIntegrado").innerHTML = jsonRespuesta.echoed_value
                                                        //NotificationService.addAlert(jsonRespuesta.echoed_value, "Error de Smart Payment");
                                                        //$(".modal").remove();
                                                        //$(".modal-backdrop").remove();
                                                    }else{
                                                        /*
                                                        ModelService.get('Document', documentParams).then(function (data){
                                                            data[0].custom8 = "";
                                                        });*/
                                                        $uibModalInstance.close('Si;' + ppTipoProcesamientoAn + ";" + ppNumeroOperacion);
                                                    }
                                                }

                                        }catch(err) {
                                            console.log(err)
                                        }
                                    });

                                    /*
                                    $scope.modalOptions.errorValidacion = "Debe indicar el número de operación para realizar la anulación.";
                                    numOperReq=true;
                                    document.getElementById('ppNumeroOperacion').focus();
                                    document.getElementById('ppNumeroOperacion').value = authCode; 
                                    console.log(authCode);*/
                                }
                                else
                                    $uibModalInstance.close('Si;' + ppTipoProcesamientoAn);
                            } else
                                $scope.modalOptions.errorValidacion = "Debe indicar el Tipo de procesamiento para la anulación.";
                        };
                        $scope.modalOptions.close = function (result) {
                            $uibModalInstance.close('No');
                        };
                    };
                }
                return $uibModal.open(tempModalDefaults).result;
            };

        }
    ]);