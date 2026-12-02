/**
 * V.1.0
 * ButtonHook corre antes de Print/Update de Document
 * Procesa de forma especial los documentReturn
 * Para enviar DTE a ARPIS
 */


ButtonHooksManager.addHandler(['before_navPosTenderUpdateOnly','before_navPosTenderPrintUpdate'],
  async function($q,$log,$uibModal, ExternalDataService,ModelService,$http, Toast,modalNCReqInfService,PrintersService,ModelService2,alertService) {
	var deferred = $q.defer();
	
	var NroCopia=1;

	console.log("INICIO CONFIGFE");

	var errorCupones = false;
	scope = ExternalDataService.scope; 

		switch(scope.document.pos_flag1.substring(0,2))
		{
			case "33": DocType='33';
										blnNotificar=true;
						
										break;
			case "39":     DocType='39';
										blnNotificar=true;
						
										break;
			case "61":     DocType='61';
										blnNotificar=true;
										
										break;
			case "00": 	
				DocType='00';
				blnNotificar=false;

				break;
			case "01": 		DocType='01';
											blnNotificar=false;
											break;
		}



		function getCurrentFormattedDate() {
			const now = new Date();
			const year = now.getFullYear();
			const month = String(now.getMonth() + 1).padStart(2, '0'); // Meses van de 0 a 11
			const day = String(now.getDate()).padStart(2, '0');
			const hours = String(now.getHours()).padStart(2, '0');
			const minutes = String(now.getMinutes()).padStart(2, '0');
			const seconds = String(now.getSeconds()).padStart(2, '0');

			return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
		}
		
		function updateInvoice(scope, $q, Folio, Comment1, Comment2, status, TED, URLPDF)
		{
			console.log("dentro de facturacion");
			var deferred = $q.defer();
			var promise = deferred.promise;
			
			ModelService.get('Document', { sid: scope.document.sid })
			.then(function(invoiceDoc)
			{
				scope.document = invoiceDoc[0];
				var fecha = getCurrentFormattedDate();

				var version_wc = 4.1

				scope.document.udf_float3 = version_wc;

				scope.document.created_datetime = fecha;
				if (Comment1 != "")
				{
					if (scope.document.comment1=='')
						scope.document.comment1 = Comment1;
				}
					
				if (Comment2 != "")
					scope.document.comment2 = 'RP';
					//scope.document.comment2 = Comment2;
				if (Folio != "")
				{
					scope.document.tracking_number = Folio;
					scope.document.fiscal_document_number = Folio;
				}
				if (status != "")
					scope.document.status = status;
				if (TED != "")
					scope.document.udf_clob1 = TED;
				
				scope.document.save().then(function(data)
				{
					deferred.resolve(true);
				});
			}, function(){deferred.reject('');
			});
			
			return promise;
						
			}
			
		function SearchInfoOriginalDocument(scope,$q,invc_sid){
			var deferredOD = $q.defer();
			var promiseOD= deferredOD.promise;
			var headers;
			var incluirColCentral;
			if (scope.prefs.centrals_returns_enabled) {
				headers = {'Centrals-Mode': 'Primary'};
				incluirColCentral=',from_centrals';
			}
			$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - Buscando Info Doc Original en PRISM");

			ModelService.get('Document', { 
				cols:'tracking_number,POS_flag1,CREATED_DATETIME,store_code,workstation_number'+ incluirColCentral ,
				filter: 'sid,eq,'+invc_sid
			}, headers).then(function(invoiceDocOD){
				if (invoiceDocOD.length==0)
				{
					$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - No encontro Info Doc Original SID:" + invc_sid);

					deferredOD.reject('Error buscando el documento original de la Nota de Cr\u00E9dito. No se encontro');
					
				}
				else
				{
					var invcOriginal = invoiceDocOD[0];
					var TipoDocOrig=invcOriginal.pos_flag1.substring(0,2);
					$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - Encontro Info Doc Original SID:" + invc_sid + ", Tipo Doc Orig:" + TipoDocOrig +  ", Tienda:" + invcOriginal.store_code + ", Folio:" + invcOriginal.tracking_number +  ", Fecha:" + invcOriginal.created_datetime);
					var dateSinHora= invcOriginal.created_datetime.replace('T',' ').split(' ')[0];
					$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - fecha sin hora:" + dateSinHora);
					//var dateDoc = new Date(dateSinHora);

					//dateDoc = new Date(dateSinHora.split('/')[2]+'-'+dateSinHora.split('/')[1]+'-'+dateSinHora.split('/')[0]);

					//var dateDocFormated= dateDoc.getFullYear() +'-' + (dateDoc.getMonth()+1).toString().padStart(2, "0") +'-' + dateDoc.getDate().toString().padStart(2, "0");
					var dateDocFormated="";
					var dateDocFormatedV9="";
					var caractersplit="";
					if (dateSinHora.indexOf("-")>0)//Hora com -
						caractersplit="-";
					else
						caractersplit="/";

					
					if (dateSinHora.split(caractersplit)[2].length==4)//la fecha viene con el año al final
					{
						if(dateSinHora.split(caractersplit)[1].padStart(2, "0") <= 12 ){
							dateDocFormated= dateSinHora.split(caractersplit)[2] +'-' + dateSinHora.split(caractersplit)[1].padStart(2, "0") +'-' + dateSinHora.split(caractersplit)[0].padStart(2, "0");
							dateDocFormatedV9= dateSinHora.split(caractersplit)[0].padStart(2, "0")  +'/' + dateSinHora.split(caractersplit)[1].padStart(2, "0") +'/' + dateSinHora.split(caractersplit)[2];
						}else{
							dateDocFormated= dateSinHora.split(caractersplit)[2]  +'-' + dateSinHora.split(caractersplit)[0].padStart(2, "0")+'-' + dateSinHora.split(caractersplit)[1].padStart(2, "0");
							dateDocFormatedV9= dateSinHora.split(caractersplit)[0].padStart(2, "0")   +'/' + dateSinHora.split(caractersplit)[2]+'/' + dateSinHora.split(caractersplit)[1].padStart(2, "0");
						
						}
					}
					else
					{
						if(dateSinHora.split(caractersplit)[1].padStart(2, "0") <= 12){
						
							dateDocFormated= dateSinHora.split(caractersplit)[0] +'-' + dateSinHora.split(caractersplit)[1].padStart(2, "0") +'-' + dateSinHora.split('-')[2].padStart(2, "0");
							dateDocFormatedV9= dateSinHora.split(caractersplit)[2].padStart(2, "0")  +'/' + dateSinHora.split(caractersplit)[1].padStart(2, "0") +'/' + dateSinHora.split('-')[0];
						}else{
							dateDocFormated= dateSinHora.split(caractersplit)[0]  +'-' + dateSinHora.split('-')[2].padStart(2, "0")+'-' + dateSinHora.split(caractersplit)[1].padStart(2, "0");
							dateDocFormatedV9= dateSinHora.split(caractersplit)[2].padStart(2, "0")   +'/' + dateSinHora.split('-')[0]+'/' + dateSinHora.split(caractersplit)[1].padStart(2, "0");
						}	
					}

						
					
					
					

					$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - Despues de Formatear fecha:" + dateDocFormated);
					//var dateDocFormatedV9= (dateDoc.getMonth()+1).toString().padStart(2, "0")  +'/' + dateDoc.getDate().toString().padStart(2, "0") + '/' + dateDoc.getFullYear();

					

					//var result = TipoDocOrig+String.fromCharCode(165)+invcOriginal.tracking_number+String.fromCharCode(165)+dateDocFormated+String.fromCharCode(165)+invcOriginal.pos_flag1+String.fromCharCode(165)+invcOriginal.store_code+String.fromCharCode(165)+invcOriginal.workstation_number+String.fromCharCode(165)+dateDocFormatedV9; 
					var result = TipoDocOrig+";"+invcOriginal.tracking_number+";"+dateDocFormated+";"+invcOriginal.pos_flag1+";"+invcOriginal.store_code+";"+invcOriginal.workstation_number+";"+dateDocFormatedV9;
					deferredOD.resolve(result);
				}
			},function(){deferredOD.reject('Error buscando el documento original de la Nota de Cr\u00E9dito');});

		return promiseOD;
		}

		function ValidateIfReqInfoDocOriginal(scope,$q,DocType){
	var deferredIDO= $q.defer();
	var promiseIDO= deferredIDO.promise;

	if (DocType=='01') //VERIFICAR SI TIENE INFO DEL DOC ORIGINAL
	{
		
		if (scope.document.ref_sale_sid == "")
		{
			if (scope.document.comment1!='')//ES UNA DEVOLUCION DE IRS
			{
				//REF;39 BOLETA ELECT;2884667;1;121;18/07/2023;MPOnline
				Comment1=scope.document.comment1;
				//39;546;2023-07-18;39 BOLETA ELECT;;;07/18/2023
				var fechaFormatoAnoMesDia= Comment1.split(';')[5].split('/')[2] + '-' + Comment1.split(';')[5].split('/')[1]  + '-' + Comment1.split(';')[5].split('/')[0] 
				deferredIDO.resolve(Comment1.split(';')[1].substring(0,2)+ ";"+ Comment1.split(';')[2]+ ";"+fechaFormatoAnoMesDia+ ";"+ Comment1.split(';')[1]+ ";"+Comment1.split(';')[4]+ ";"+Comment1.split(';')[3]+ ";"+Comment1.split(';')[5]);
			}
			else//NO ES UNA DEVOLUCION DE IRS
			{
					var modalOptions = {
					closeButtonText: 'Cancelar',
					actionButtonText: 'Continuar',
					headerText: 'Solicitud de informaci\u00F3n adicional Nota de Cr\u00E9dito',
					bodyText1: 'Esta Nota de Cr\u00E9dito no posee los datos de la Factura Original. Por favor complete los siguientes datos. ' 
				};
				
				modalNCReqInfService.showModal({}, modalOptions)
				.then(function (resultContinuar) {
					if (resultContinuar.split(';')[0]=="Si") 
					{
						var dateDocOrig = new Date(resultContinuar.split(';')[3]);
						var dateDocFormated= dateDocOrig.getFullYear() +'-' + (dateDocOrig.getMonth()+1).toString().padStart(2, "0") +'-' + dateDocOrig.getDate().toString().padStart(2, "0");
						var dateDocFormatedV9= (dateDocOrig.getMonth()+1).toString().padStart(2, "0")  +'/' + dateDocOrig.getDate().toString().padStart(2, "0") + '/' + dateDocOrig.getFullYear();
						
						//39;546;2023-07-18;39 BOLETA ELECT;;;07/18/2023
						infoFCOriginalNC =  resultContinuar.split(';')[2].substring(0,2)+";"+resultContinuar.split(';')[1]+";"+dateDocFormated+";"+resultContinuar.split(';')[2]+";"+";"+";"+dateDocFormatedV9; 
						Comment1 = "REF:" + resultContinuar.split(';')[2] + ";"+resultContinuar.split(';')[1] + ";;;" + dateDocFormatedV9;
						deferredIDO.resolve(infoFCOriginalNC);
					}
					else
					{
						deferredIDO.reject("No");
					}
				});
			}
			
			
		}
		else
		{
				SearchInfoOriginalDocument(scope,$q, scope.document.ref_sale_sid)
			.then(function(dataReturn){
				//Comment1 ="REF:" + dataReturn.split(String.fromCharCode(165))[3] + ";"+dataReturn.split(String.fromCharCode(165))[1] + ";" + dataReturn.split(String.fromCharCode(165))[5] + ";" + dataReturn.split(String.fromCharCode(165))[4] + ";" + dataReturn.split(String.fromCharCode(165))[6];
				//Comment1 ="REF:39 BOLETA ELECT;1028;1;001;16/02/2023
				Comment1 ="REF:" + dataReturn.split(';')[3] + ";"+dataReturn.split(';')[1] + ";" + dataReturn.split(';')[5] + ";" + dataReturn.split(';')[4] + ";" + dataReturn.split(';')[6];
				deferredIDO.resolve(dataReturn); //"39;1028;16-02-2023;39 BOLETA ELECT;001;1;16/02/2023"
					

			})
			.catch(function(err){
				deferredIDO.reject(err);
				
				
			});
		}
		
		
	}
	else
		deferredIDO.resolve("");
	
	return promiseIDO;
		}
			
		async function compararVersionApi(){
			var reqSettings = {
				url: "/api-tekappy/Api.php?url=compararFechasArchivos",
				method: "POST",
				dataType: "json",
				contentType: 'application/json',
				params: {
					sid: scope.document.sid
				},
				headers: {
					"accept": "application/json; charset=utf-8;"
				}
			};
					
			var respuesta = await $http(reqSettings);
	
		}
		
		//alert('Tipo Documento: ' + scope.document.pos_flag1);
		//Toast.Success('Facturación Electrónica', scope.document.pos_flag1 + ' generada exitosamente: ');
		//Toast.Error('Facturación Electrónica','No se pudo actualizar el documento en PRISM con la información Fiscal.');


		await compararVersionApi();
		
		if (blnNotificar == true)
		{
			
			ValidateIfReqInfoDocOriginal(scope,$q,DocType)
			.then(function(dataReturn) {
				
				var dataDevolucion = dataReturn;
				ModelService.get('Customization', { 
							filter:'name,eq,EniacProxy_SAMCL',
							cols:'configuration' 
						}).then(function(config){
							if (config.length>0)
							{
								FEGeneralConfig = config[0].configuration;
								var custom = angular.fromJson(FEGeneralConfig);
								var strRUT = custom.RUTEMPRESA_FISCAL;
								var strURL = custom.URL_ARPIS_FE;
								var strACTECO = custom.ACTECO;
								var strRznSocial = custom.RZNSOCIAL;
								var strGiroEmisor = custom.GIROEMISOR;
								var strURLARPIS_LINKPDF = custom.URL_ARPIS_LINKPDF;
								var strUSER_LINKPDF = custom.USUARIO_LINKPDF;
								var strPWD_LINKPDF = custom.PWD_LINKPDF;
								var reqValidateFoliosRest = {
									url: "/v1/rest/CALLCREATEFE",
									method: "POST",
									dataType: "json",
									data: {"TipoDoc":DocType, "RUT":strRUT, "SID":scope.document.sid, "URL_ARPIS":strURL, "auth-session":sessionStorage.getItem("PRISMAUTH"),
									"ACTECO":strACTECO, "RZNSOCIAL":strRznSocial, "GIROEMISOR":strGiroEmisor, "COMMENT1":dataReturn, "URL_ARPIS_LINKPDF":strURLARPIS_LINKPDF,
									"USER_LINKPDF":strUSER_LINKPDF,  "PASSWORD_LINKPDF":strPWD_LINKPDF },
									headers: { "accept":"text/json; charset=ISO-8859-1;", "auth-session":sessionStorage.getItem("PRISMAUTH")}
									};
									
									$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - Lo que se envia como COMMENT1:" + dataReturn);

									var blnContinuarFE = true;
									$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - Enviando a Crear Documento Electronico");

									waitingDialog.show('Iniciando Proceso de Notificaci\u00F3n de  Documento Electr\u00F3nico');

									$http(reqValidateFoliosRest).then(function(responseValFacElec)
									{
										
										$log.log( new Date().getHours()+ ':' + new Date().getMinutes() + ":" + new Date().getSeconds() + " - Proceso de validacion respondio");
										
										if (responseValFacElec.status == 200) 
										{
											var dataResponseValFacElec = responseValFacElec.data;
											var respStatus = dataResponseValFacElec.split(String.fromCharCode(165))[0].split(':')[1];
											
											if (respStatus == "0")
											{
												var FolioNo = dataResponseValFacElec.split(String.fromCharCode(165))[1].split(':')[1];
												var Comment2 = dataResponseValFacElec.split(String.fromCharCode(165))[2].split(':')[1];
												var URLPDF = "";
												try
												{
													URLPDF = dataResponseValFacElec.split(String.fromCharCode(165))[3].replace("URLPDF:","").replaceAll("'","");
												}
												catch {}
												if (DocType=='61')
													var Comment1 = dataResponseValFacElec.split(String.fromCharCode(165))[4].split(':')[1];
												var TED = "";
												try
												{
													TED = dataResponseValFacElec.substring(dataResponseValFacElec.indexOf("TED:")+4);
												}
												catch {}
												// Update fields PRISM
												updateInvoice(scope, $q, FolioNo, Comment1, Comment2, "", TED,URLPDF)
												.then(function(resultUpdate)
												{
													if (resultUpdate === true)
													{
														//$(".modal").remove();
														//$(".modal-backdrop").remove();
														setTimeout(function () { waitingDialog.hide(); }, 0);
														

														if (DocType=='61')
															Toast.Success('Nota de Credito Generada y Firmada Exitosamente. Numero de Folio: ' + FolioNo);
														if (DocType=='33')
															Toast.Success('Factura Generada y Firmada Exitosamente. Numero de Folio: ' + FolioNo);
														if (DocType=='39')
															Toast.Success('Boleta Generada y Firmada Exitosamente. Numero de Folio: ' + FolioNo);
														
														deferred.resolve();
															//PrintersService.Print(Impresora, FolioNo,NroCopia, true, 'document', scope.document.sid,DisenoImp).then(function(data){
															//$log.log('Impresion realizada');                                                            
															//deferred.resolve();
																
															//}).catch(function(err){
															//	$log.log(err);
															//	Toast.Error('Error al imprimir');
																//deferred.resolve();
															
															//});


														//deferred.resolve();
													}
													else
													{
														var Error1 = '';
														var Error2 = '';
														setTimeout(function () { waitingDialog.hide(); }, 0);

														try {
															Error1 = 'Falla en actualizacion del Folio';
															Error2 = '';
														} catch (error) {}
														
														var modalOptions = {
															closeButtonText: 'Cerrar',
															headerText: 'Error',
															bodyText1: Error1,
															bodyText2: Error2
														};
														alertService.showModal({}, modalOptions)
														.then(function(result) {
															$(".modal").remove();
															$(".modal-backdrop").remove();
															deferred.reject();
														});
													}
												})
												.catch(function(err) {
													setTimeout(function () { waitingDialog.hide(); }, 0);
													var modalOptions555 = {
														closeButtonText: 'Cerrar',
														headerText: 'Error',
														bodyText1: 'Error: ' + err,
														bodyText2: ''
													};
													
													alertService.showModal({}, modalOptions555)
													.then(function(result) {
														$(".modal").remove();
														$(".modal-backdrop").remove();
														deferred.reject();
													});
												});
												
											}
										
											else
											{
												setTimeout(function () { waitingDialog.hide(); }, 0);
												var msgStatus = dataResponseValFacElec.split(String.fromCharCode(165))[1].split(':')[1];
												if (msgStatus.lastIndexOf("re-imprimir")>0) 
												{
																											
														deferred.resolve();
														Toast.Warning('Documento.', 'Status: ' + respStatus + ', Mensaje: ' + msgStatus);
														
												}
												else{
													Toast.Error('No se pudo generar la Factura Electronica.', 'Status: ' + respStatus + ', Mensaje: ' + msgStatus);
													deferred.reject();
												}
											}
										}
										else									
										{
											setTimeout(function () { waitingDialog.hide(); }, 0);
											Toast.Error('Comunicación','Error de comunicación con el EniacProxyApp: Estatus ' + responseValFacElec.status + ", " + responseValFacElec.statusText);
											deferred.reject();
										}
										},  function(errorLogin)
										{
											setTimeout(function () { waitingDialog.hide(); }, 0);
											if (errorLogin.status=="555")//ERROR DEL PROXYAPP
											{    
												Toast.Error('Comunicación','Error 555 de comunicación con el EniacProxyApp.');
												deferred.reject();
											}
											else if (errorLogin.status=="501")//ERROR DEL PROXYAPP
											{
												Toast.Error('Comunicación',' No hay comunicación con la aplicación EniacProxyApp. Por favor cierre el PRISM Proxy y la aplicación EniacProxyApp y vuelva a iniciar.');
												deferred.reject();
											}
											else
											{		
												Toast.Error('Comunicación',"ERROR: " + errorLogin.statusTex);
												deferred.reject();
											}
										})
										.catch(function(err){
											Toast.Error('Comunicación',"ERROR: " + err.statusTex);
											deferred.reject();
										});
												
								}
								else
								{
									Toast.Error('Configuracion','Error: no se ha encontrado el RUT fiscal dentro de la customizacion de PRISM.');
									deferred.reject();
								}
							});
		
		});
		}
		else
		{
			console.log("Antes del llamado para cambiar fecha");


			var version_wc = 4.1

			var reqUploadSettings = {
				url: "/api-arpis/Api.php?url=updateCreatedDateTime",
				method: "POST",
				dataType: "json",
				contentType: "application/json",
				params: {
					sid: scope.document.sid,
					version: version_wc
				},
				headers: {
					accept: "application/json; charset=utf-8;",
				},
			};

			$http(reqUploadSettings).then(function(){
				deferred.resolve();
			})

		}
		console.log("fin ConfigFE");
		return deferred.promise;
}
           
	


);