/*
This directive allows us to pass a function in on an enter key to do what we want.
 */
angular.module("prismApp").directive('dlEnterKey', function () {
    return function (scope, element, attrs) {

        element.bind("keydown keypress", function (event) {
            var keyCode = event.which || event.keyCode;

            // If enter key is pressed
           if (keyCode === 13) {
                scope.$apply(function () {
                    // Evaluate the expression
                    scope.$eval(attrs.dlEnterKey);
                });

                event.preventDefault();
            }
			
        });
    };
});

/* FUNCIONES PARA INTEGRACION CON GOOGLE (ARPIS)*/
function cargaAutocompleteDirecciones(arpis_dir_google){
	console.log("estoy en la funcion cargaAutocompleteDirecciones con el valor " + arpis_dir_google);
	arpis_utiliza_api_dir_google = arpis_dir_google;

	if(arpis_utiliza_api_dir_google ){ 
		console.log("mostrando api google");
		$('#direccion').attr('readonly', true);
		$('#comuna').attr('readonly', true);
		$('#ciudad').attr('readonly', true);
		$('#region').attr('readonly', true);
	  
	}else{ 
		$(".buscardir").hide();
		$('#direccion').attr('readonly', false);
		$('#comuna').attr('readonly', false);
		$('#ciudad').attr('readonly', false);
		$('#region').attr('readonly', false);
	}
	console.log("cargando autocomplete");
	// Cree el objeto de autocompletado, restringiendo la búsqueda
	  autocomplete = new google.maps.places.Autocomplete(
		 (document.getElementById('dir_autocomplete')),
		  { types: ['geocode']
			,componentRestrictions: {country: "mx"}
			});
	// Cuando el usuario selecciona una dirección en el menú desplegable
		console.log("agregando listener");
	  google.maps.event.addListener(autocomplete, 'place_changed', function() {
		fillInAddress();
	  });

}


		function fillInAddress() {
  var place = autocomplete.getPlace();
  
  console.log("Detalles del lugar:", place);
  
   document.getElementById('direccion').value = place.formatted_address;
  document.getElementById('comuna').value = ''; // Cambio de comuna a municipio
  document.getElementById('ciudad').value = '';
  document.getElementById('region').value = ''; // Cambio de region a codigo postal
  
  // Recibe cada componente de la dirección de los lugares más detalles
  // y llena el campo correspondiente en el formulario.
  var dir_numero = "";
  var dir_calle = "";
  var codigo_postal = ""; // Variable para almacenar el código postal
  for (var i = 0; i < place.address_components.length; i++) {
    var addressType = place.address_components[i].types[0];
    if (componentForm[addressType]) {
      var val = place.address_components[i][componentForm[addressType]];

      switch (addressType) {
        case 'street_number':
          dir_numero = val;
          break;
        case 'route':
          dir_calle = val;
          break;
        case 'postal_code': // Si el tipo de dirección es código postal
          document.getElementById('region').value = val; // Guardar el valor del código postal
          break;
        case 'locality': // Cambio de comuna a municipio
          document.getElementById('comuna').value = val;
          break;
        case 'administrative_area_level_1': // Ciudad
          document.getElementById('ciudad').value = val;
          break;
        default:
          // code block
      }
    }
  }
  var direccion_completa = dir_numero && dir_calle ? (dir_calle + " " + dir_numero) : 'No Ingresado'
  document.getElementById('direccion').value = direccion_completa;
}

/* END FUNCIONES PARA INTEGRACION CON GOOGLE (ARPIS)*/


function funcionCambioTipoCliente()
    {
        var selectElement = document.getElementById("TipoCliente");
        var selectedOption = selectElement.options[selectElement.selectedIndex].value;
        var selectElementTipoDOc = document.getElementById("itemPosFlag1");
        var selectedOptionTipoDOc = selectElementTipoDOc.options[selectElementTipoDOc.selectedIndex].value;
        selectedOptionTipoDOc = selectedOptionTipoDOc.substring(0,2);
		
        let asterisk = document.querySelectorAll('.asterisk');
		var GiroLabel =document.getElementById("GiroLabel");

        var inputdireccion = document.getElementById("direccion");
        var inputcomuna = document.getElementById("comuna");
        var inputciudad = document.getElementById("ciudad");
		var inputregion = document.getElementById("region");
        var inputnotas = document.getElementById("notas");
		
		if (selectedOption == 'E') {
            asterisk.forEach(function(elemento) {
                elemento.style.display = 'inline';
            });
        } else {
            // Cuando el tipo de cliente es Persona Natural ('PN')
            asterisk.forEach(function(elemento) {
                elemento.style.display = 'none';
            });
        }

        if ((selectedOption=='E'))
        {
            if(selectedOption=='E'){
				 
                document.getElementById('notas').value='';
				document.getElementById('apellido').value=' ';
				var contenidoHTML = "Razon Social";
				var div = document.getElementById("div_nombre");
				div.innerHTML = contenidoHTML;
				var div2 = document.getElementById("div_apellido_label");
				div2.style.display = "none";
				var div3 = document.getElementById("div_apellido_field");
				div3.style.display = "none";
			//	asterisk.style.display = "inline";
				GiroLabel.style.display = "none";
				
			}else{
				
				document.getElementById('notas').value='Persona Natural';
				document.getElementById('apellido').value='';
					var contenidoHTML = "Nombre";
					var div = document.getElementById("div_nombre");
					div.innerHTML = contenidoHTML;
					var div2 = document.getElementById("div_apellido_label");
					div2.style.display = "block";
					var div3 = document.getElementById("div_apellido_field");
					div3.style.display = "block";
					//asterisk.style.display = "none"; // Oculta el contenedor
					GiroLabel.style.display = "none";
			}		
		
				inputregion.setAttribute("required", "");
                console.log(inputregion.hasAttribute("required"));
	
        }
        else{
				if(selectedOption=='PN'){
					document.getElementById('notas').value='Persona Natural';
					document.getElementById('apellido').value='';
					var contenidoHTML = "Nombre";
					var div = document.getElementById("div_nombre");
					div.innerHTML = contenidoHTML;
					var div2 = document.getElementById("div_apellido_label");
					div2.style.display = "block";
					var div3 = document.getElementById("div_apellido_field");
					div3.style.display = "block";
					//asterisk.style.display = "none"; // Oculta el contenedor
					GiroLabel.style.display = "none";
				}else{
					var contenidoHTML = "Razon Social";
					document.getElementById('apellido').value=' ';
					var div = document.getElementById("div_nombre");
					div.innerHTML = contenidoHTML;
					var div2 = document.getElementById("div_apellido_label");
					div2.style.display = "none";
					var div3 = document.getElementById("div_apellido_field");
					div3.style.display = "none";
					//asterisk.style.display = "inline"; // Muestra el contenedor
					GiroLabel.style.display = "none";
				}	
				
				inputregion.removeAttribute("required");
		
        }
    }


	function formatearRFC(rfc) {
		// Remove any spaces and convert to uppercase
		rfc = rfc.replace(/\s+/g, '').toUpperCase();
		var tipoPersona = document.getElementById('TipoCliente').value;
		// Format RFC based on length
		if(rfc.length === 0){
			return "";
		}
		else if (rfc.length === 12 && tipoPersona === "E") {
			return rfc.substring(0, 4) + rfc.substring(4, 10) + rfc.substring(10);
		} else { // assuming length === 13
			return rfc.substring(0, 3) + rfc.substring(3, 9) + rfc.substring(9);
		}
	}

	prismApp.controller("ValidarClienteCtrl", ["$http", "$scope", "$window", "$q", "DocumentPersistedData", "ExternalDataService", "ModelService", "$state", "$stateParams", "$timeout", "$log", "NotificationService", "PrismUtilities", "prismSessionInfo", "$rootScope","Toast", function ($http, $scope, $window, $q, DocumentPersistedData, ExternalDataService, ModelService, $state, $stateParams, $timeout, $log, NotificationService, PrismUtilities, o, e, Toast) {
    var deferred = $q.defer();

    var primeraCarga = true;

    $scope.setDefaultSearch = function(lista){
        if(primeraCarga){
            $scope.setSearchType(lista[1].field);
            primeraCarga = false;
        }
        
    }


    $scope.buildQueryVC = function ($event) {

        var emailAdr;
        var reqSettings = {
            url: "/api-arpis/Api.php?url=getAmbiente",
            method: "POST",
            dataType: "json",
            contentType: 'application/json',
            params :{ "opc": "AMBIENTACION"},
                headers: {
                    "accept": "application/json; charset=utf-8;",
                    "Access-Control-Allow-Origin": "*"
                }
         };

        $http(reqSettings).then(function(response){
            var responseData = response.data;
            var jsonCredentials = angular.fromJson(responseData);
            try{
                if(jsonCredentials[0].VALOR == "PROD"){
                    emailAdr = "custemail.emailaddress";
                }else{
                    emailAdr = "emailaddress";
                }
            }catch(err){
                emailAdr = "custemail.emailaddress";
            }

            console.log(emailAdr);

            console.log("este es el scope searchtype");
            console.log($scope.searchType);
            console.log("este es el scope");
            console.log($scope);
            var clienteDef = document.getElementById("TipoCliente");
            clienteDef.options.selectedIndex = 0;
            var strSearchType = $scope.searchType;
            var strDocumentIdClient = $scope.form.searchFilter;
            
        var filter ='';
        if (strSearchType == 'fullname')
           filter = 'fullname,lk,' + strDocumentIdClient + '*';
        else
        {
            document.getElementById('notas').value='Persona Natural';
            funcionCambioTipoCliente();
    
            var esMail = false;
            console.log("este es el tipo de busqueda");
            console.log(strSearchType);
            if (strSearchType != emailAdr && strDocumentIdClient != "XAXX010101000"){
                strDocumentIdClient= formatearRFC(strDocumentIdClient);
                $scope.$parent.form.searchFilter=strDocumentIdClient;
                esMail = false;
                filter = 'info1,lk,' + strDocumentIdClient + '*';
            }else{
                $scope.$parent.form.searchFilter=strDocumentIdClient;
                filter = 'info1,lk,' + strDocumentIdClient + '*';  
                console.log("este esta en el filter")
                console.log(strDocumentIdClient);
                esMail = true;
                console.log("es mail");
            }
        }
    
        document.getElementById("dir_autocomplete").value = "";
        
        
               
            ModelService.get('Customer', {
                    filter: filter
                })
                .then(function (customers) {
                    $scope.customers = customers;
                    var emailExiste = false;
                    console.log("es mail?");
                    console.log(esMail);
                    if(esMail){
                        
                        var httpPromises = [];
                        var skiplistado = false;
                        console.log("antes de email existe");
                            if(!emailExiste){
                                console.log("despues");
                                var reqSettings = {
                                    url: "/api-arpis/Api.php?url=getEmailsExistentes",
                                    method: "GET",
                                    dataType: "json",
                                    contentType: 'application/json',
                                    params: {
                                        "email": strDocumentIdClient.replace("*", "%") ,
                                    },
                                    headers: {
                                        "accept": "application/json; charset=utf-8;",
                                        "Access-Control-Allow-Origin": "*"
                                    }
                                };
                                var httpPromise = $http(reqSettings).then(function (response) {
                                    console.log("Estoy dentro de la busqueda");
                                    console.log(response);
                                    try{
                                        var payment = angular.fromJson(response.data);
                                        var jsonRespuesta = angular.fromJson(payment[0]);
                                        
                                        var cust_sid = jsonRespuesta['CUST_SID'];
                                        if(cust_sid){
                                            emailExiste = true;
                                            console.log("email existe");
                                        }
                                            
                        
                                    }catch(err){
                                        console.log(err);
                                    }
                                    
                                   
                                });
                            }
                            
                           
                                httpPromises.push(httpPromise);
                        
                        
                    }
                    
                    $q.all(httpPromises).then(function () {
                       
                        if (customers.length > 0 && !esMail || emailExiste) {
                            if (strDocumentIdClient.length>0)
                                if (strDocumentIdClient.substring(strDocumentIdClient.length-1)!='*')
                                    $scope.form.searchFilter=strDocumentIdClient + '*';
                                formDialog.closeForm('ValidarClienteForm');
                                console.log("build query");
                                console.log($event);
                                $scope.buildQuery($event);
                        } else {
                            $scope.form.searchFilter.disable = true;
                            if(strSearchType != emailAdr){
                                
                                formDialog.setDocumentId(strDocumentIdClient);
                                document.getElementById("correo").value = ""
                            }else{
                            
                                formDialog.setDocumentId("");
                                document.getElementById("correo").value = strDocumentIdClient;
                            }
                            formDialog.openForm('ValidarClienteForm');
                            
                            
                            /*VERIFICACION para datos locales cuando se utilizan muchas tiendas apuntando a un solo webclient ARPIS*/
                            var arpis_dataConfiguracion;
                            var arpis_dir_google_local = arpis_dir_google;
                            ModelService.get('Proxy').then(function(datawk){
                                    workstation_name= datawk[0]['workstation_name'];
                                    ModelService.get('Proxy',{filter:'workstation_name,eq,'+ workstation_name,cols:'sid'}).then(function(data){
                                        ModelService.get('ProxyExtension',{proxy_sid:data[0].sid,cols:'*'}).then(function(datas){
                                            if(datas[0] === undefined || datas[0] === "undefined" || datas[0] === "" ){
                                                arpis_dir_google_local = arpis_dir_google;
                                                cargaAutocompleteDirecciones(arpis_dir_google_local);
                                            }else{
                                                vyv_dataConfiguracion = datas[0]['configuration'];
                                                if(vyv_dataConfiguracion === undefined || vyv_dataConfiguracion === "undefined" || vyv_dataConfiguracion === "" ){
                                                    arpis_dir_google_local = arpis_dir_google;	
                                                    cargaAutocompleteDirecciones(arpis_dir_google_local);
                                                }else{
                                                    var lisconfiguration = JSON.parse(datas[0]['configuration']);
                                                    try{
                                                        var vyv_utiliza_api_google_proxy = lisconfiguration.UtilizaApiGoogle;
                                                        if(vyv_utiliza_api_google_proxy == undefined || vyv_utiliza_api_google_proxy == "undefined" || vyv_utiliza_api_google_proxy === undefined || vyv_utiliza_api_google_proxy === "undefined" || vyv_utiliza_api_google_proxy === "" ){
                                                            arpis_dir_google_local = arpis_dir_google;
                                                            cargaAutocompleteDirecciones(arpis_dir_google_local);									
                                                        }else{	
                                                            if(vyv_utiliza_api_google_proxy == "NO"){
                                                                arpis_dir_google_local = false;
                                                                cargaAutocompleteDirecciones(arpis_dir_google_local);
                                                            }else{
                                                                arpis_dir_google_local = true;
                                                                cargaAutocompleteDirecciones(arpis_dir_google_local);
                                                            }
                                                        }
                                                    } catch (error) {
                                                        arpis_dir_google_local = true;
                                                        cargaAutocompleteDirecciones(arpis_dir_google_local);
                                                    }		
                                                }	
                                            }	
                                        })			
                                    })	
                            }, function (error) {		
                                console.log("error " + error);
                                console.log(cargaAutocompleteDirecciones);
                            });					
                            console.log("termine llamado al proxy");
                            
                            
                            
                            document.getElementById('nombre1').focus();
                            /*END VERIFICACION para datos locales cuando se utilizan muchas tiendas apuntando a un solo webclient ARPIS*/
                            
                            
                        }
    
                    });
                    
                });
    
            deferred.resolve();
            
        });

       
    };

    $scope.quickCustomer = function ($event) {
	//$scope.form.searchFilter.disable = true;
        formDialog.setDocumentId(formatearRFC(strDocumentIdClient));
        formDialog.openForm('ValidarClienteForm');
		console.log("en quick customer");
        deferred.resolve();
    };

    $scope.GuardarCliente = function ($event) {

        var selectElement = document.getElementById("TipoCliente");
        var selectedOption = selectElement.options[selectElement.selectedIndex].value;

        document.getElementById("info1").removeAttribute("required");
        document.getElementById("correo").removeAttribute("required");

        var selectElementTipoDOc = document.getElementById("itemPosFlag1");

		if(selectElementTipoDOc.options[selectElementTipoDOc.selectedIndex].value == "01 DEVOLUCIÓN" || selectedOption=='E'){
            document.getElementById("region").setAttribute("required", "") ;
        }else{
            document.getElementById("region").removeAttribute("required") ;
        }

        var nomb = document.getElementById('nombre1').value;
        var apel = document.getElementById('apellido').value;
        var cedu = formatearRFC(document.getElementById('info1').value.toUpperCase());
        var notas = document.getElementById('notas').value;
        var direc = document.getElementById('direccion').value
        var comuna = document.getElementById('comuna').value;
	    var ciudad = document.getElementById('ciudad').value;
		var region = document.getElementById('region').value;

        var inputdireccion = document.getElementById("direccion");
        var inputcomuna = document.getElementById("comuna");
        var inputciudad = document.getElementById("ciudad");
		var inputregion = document.getElementById("region");
        var inputnotas = document.getElementById("notas");

        var selectElementTipoCliente = document.getElementById("TipoCliente");
        var selectedOptionTipoCliente = selectElementTipoCliente.options[selectElementTipoCliente.selectedIndex].value;
	

        //var ddlSexo = document.getElementById("sexo");
        //var selectedValueSexo = ddlSexo.options[ddlSexo.selectedIndex].value;
        //var ddlTipoCliente = document.getElementById("tipoCliente");
        //var selectedValueTipoCliente = ddlTipoCliente.options[ddlTipoCliente.selectedIndex].value;
        var msgValidation = "El (los) siguiente(s) campo(s) es(son) requerido(s): ";
        var msgValidationTipoIdentidad = ". \nEl campo RFC debe contener solo ";
        var blnTodoOk = true;

        if(document.getElementById("info1").value == "" && selectedOption == 'E'){
            msgValidation += "\n * RFC";
            blnTodoOk = false;
        }

        if (nomb == "") {
            msgValidation += "\n * Nombre";
            blnTodoOk = false;
        }
        if (apel == "") {
            msgValidation += "\n * Apellido";
            blnTodoOk = false;
        }
        
        console.log(region + " asdasda " + inputregion.hasAttribute("required") );

		if ((direc == "") && (inputdireccion.hasAttribute("required"))) {
            msgValidation += "\n * Direccion";
            blnTodoOk = false;
        }

		if ((comuna == "") && (inputcomuna.hasAttribute("required"))) {
				msgValidation += "\n * Comuna";
				blnTodoOk = false;
			}
		if ((ciudad == "") && (inputciudad.hasAttribute("required"))){
				msgValidation += "\n * Ciudad";
				blnTodoOk = false;
			}
        if (selectedOption == 'E') {
            if ((region == "") && (inputregion.hasAttribute("required"))){
                msgValidation += "\n * Codigo Postal";
                blnTodoOk = false;
            }
        }				
		if ((notas == "") && (inputnotas.hasAttribute("required"))){
				msgValidation += "\n * Giro";
				blnTodoOk = false;
			}

		if (direc.length > 40) {
            msgValidation += ". \nEl campo Direccion no puede ser mayor a 40 caracteres. ";
                blnTodoOk = false;
         }	

           info1.value = formatearRFC(info1.value);
			console.log(info1.value);
			if (info1.value.length != 0 || document.getElementById('correo').value.length == 0){
				if(info1.value.length == 0){
                    msgValidation += ". \nEl campo RFC y/o Correo deben ser llenados";
                    blnTodoOk = false;
                }else if (info1.value.length > 13) {
					msgValidation += ". \nEl campo RFC no puede ser mayor a 13 caracteres. ";
					console.log(info1.value);
					console.log(info1.value.length);
					blnTodoOk = false;
				} else if (info1.value.length == 12 && document.getElementById("TipoCliente").value != "E") {
					msgValidation += ". \nEl campo RFC debe tener 13 caracteres ";
					blnTodoOk = false; 
				} else if (info1.value.length == 13 && document.getElementById("TipoCliente").value != "PN") {
					msgValidation += ". \nEl campo RFC debe tener 12 caracteres. ";
					blnTodoOk = false; 
				}else if (info1.value.length < 12) {
					msgValidation += ". \nEl campo RFC debe tener mas de 11 caracteres. ";
					blnTodoOk = false; 
				}else if (!(/^[A-Z]{3,4}\d{6}\w{3}$/).test(info1.value)) {
                    console.log("RFC a machar : " + info1.value)
                    msgValidation += ". \nFormato RFC invalido";
                    blnTodoOk = false;
				}else{
					binTodoOk = true;
				}
			}



        if (blnTodoOk) msgValidation = "";

        var regexMail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        
             
       
        if(document.getElementById('correo').value.length != 0){

            if (!regexMail.test(document.getElementById('correo').value)) {
                msgValidation += "\n Formato de correo inválido.";
                blnTodoOk = false;
            }
        }
        if(blnTodoOk){
            function checkIfEmailExists() {
                return new Promise((resolve, reject) => {
                    var blnTodoOK = true;
        
                    var reqSettings = {
                        url: "/api-arpis/Api.php?url=getEmailsExistentes",
                        method: "GET",
                        dataType: "json",
                        contentType: 'application/json',
                        params: {
                            "email": document.getElementById("correo").value ,
                        },
                        headers: {
                            "accept": "application/json; charset=utf-8;",
                            "Access-Control-Allow-Origin": "*"
                        }
                    };
                    $http(reqSettings).then(function (response) {
                        try{
                            var payment = angular.fromJson(response.data);
                            console.log(response);
                            console.log(response.data);
                            var jsonRespuesta = angular.fromJson(payment[0]);
                            
                            var cust_sid = jsonRespuesta['CUST_SID'];
                            console.log("Cust_sid" + cust_sid);
                            blnTodoOK = false;
                            resolve(blnTodoOK);
                            
                            
                        }catch(err){
                            
                            console.log(err);
                            resolve(blnTodoOK);
                        }
                        
                       
                    }).catch(reject);
                });
            }

            checkIfEmailExists().then(blnTodoOk =>{
                console.log( "check todo ok " + blnTodoOk);
                if (blnTodoOk) {
                    //Validar si el customerID ya existe en PRISM
                    
                    var customer = ModelService.create('Customer');
                    console.log(customer);
                    customer.first_name = nomb;
                    customer.last_name = apel;
                    if(cedu == ""){
                        customer.info1 = "XAXX010101000";
                    }else{
                        customer.info1 = cedu;
                    }
                    customer.info2 = selectedOptionTipoCliente;
                    document.getElementById('info1').value=cedu;
                    /*
                    $scope.info1Value=cedu;
                    $scope.$parent.form.searchFilter=cedu;*/
        
        
                    if(info1.value.length != 0 && info1.value != "XAXX010101000"){
                        filter = 'info1,eq,' + customer.info1;
                    }else{
                        filter = 'info1,eq,' + "9999999";
                    }
        
                    //Validar si el customerID ya existe en PRISM
                    ModelService.get('Customer', {
                        filter: filter
                    })
                    .then(function (customers) {
                        if (customers.length>0 && info1.value.length != 0)
                        {
                            NotificationService.addAlert("No se puede crear el cliente porque ya este ID existe con otro RFC", '1185');
                            
                        }
                        else//crea el usuario
                        {
                            //if (notas != "")
                            //    customer.Notes = notas;
                            //else
                            //    customer.Notes='Persona Natural';
                            try{

                                $http.get("/api-arpis/Api.php?url=getTypeSids", {
                                    headers: {
                                        "accept": "application/json",
                                        "auth-session": sessionStorage.getItem("PRISMAUTH")
                                    }
                                }).then(function (responseSid) {
                                    console.log("response Sid");
                                    console.log(responseSid);
                                    var responseData = responseSid.data;
                                    console.log("Data");
                                    console.log(responseData)
			                        var jsonSids = angular.fromJson(responseData[0]);
                                    console.log(jsonSids);

                                    try{
                                        var queryAdrSid = jsonSids['ADRTYPESID'];
                                        var queryEmlSid = jsonSids['EMLTYPESID'];
                                        var queryPhnSid = jsonSids['PHNTYPESID'];
                                    }catch(err){
                                        var queryAdrSid = "1";
                                        var queryEmlSid = "1";
                                        var queryPhnSid = "!";
                                    }
                                    

                                    var blnnewAdd = false;
                                    var blnnewEml = false;
                                    var blnnewPhn = false;
                                    var blnnewPhnO = false;
                                    var tflag = 0;
                        
                                    var newAdd = ModelService.create('Address');
                                    newAdd.field = document.getElementById('direccion').value;
                                    console.log("Direccion : " + newAdd.field);
                        
                                    var addType = null;
                                    if (newAdd.field != "") {
                                        blnnewAdd = true;
                                        tflag++;
                                        ModelService.get("Addresstype", {
                                            cols: "sid,type_name",
                                            filter: "subsidiary_sid,eq," + o.get().subsidiarysid,
                                            sort: "type_name,ASC"
                                        }).then(function (t) {
                                            addType = t;
                                        });
                                        newAdd.Address_Line_1 = newAdd.field;
                                        //var comuna = document.getElementById('comuna').value;
                                        //var ciudad = document.getElementById('ciudad').value;
                                        if (comuna != "")
                                            newAdd.Address_Line_2 = comuna;
                                        if (ciudad != "")
                                            newAdd.Address_Line_3 = ciudad;
                                        if (region != "")
                                            newAdd.Address_Line_4 = region;
                                        newAdd.Country_Code="MEX";
                                        //if (selectedValueSexo != "")
                                        //   newAdd.Address_Line_4 = selectedValueSexo;
                                        //if (selectedValueTipoCliente != "")
                                        //    newAdd.Address_Line_5 = selectedValueTipoCliente;
                                        newAdd.Primary_Flag = true;
                                        newAdd.active = true;
                                    }
                        
                                    var newEml = ModelService.create('Email');
                                    newEml.field = document.getElementById('correo').value;
                        
                                    var emlType = null;
                                    if (newEml.field != "") {
                                        blnnewEml = true;
                                        tflag++;
                                        ModelService.get("Emailtype", {
                                            cols: "sid,email_type",
                                            filter: "sbs_sid,eq," + o.get().subsidiarysid,
                                            sort: "email_type,asc"
                                        }).then(function (t) {
                                            emlType = t;
                                        });
                                        newEml.Email_Address = newEml.field;
                                        newEml.Primary_Flag = true;
                                        console.log("aqui esta el email type " + emlType);
                        
                                    }
                        
                                    var newPhn = ModelService.create('Phone');
                                    newPhn.field = document.getElementById('telefono').value;
                        
                                    var newPhnO = ModelService.create('Phone');
                                    newPhnO.field = document.getElementById('telefonoO').value;
                                    var phnType = null;
                                    if ((newPhn.field != "") || (newPhnO.field != "")) {
                                        blnnewPhn = true;
                                        tflag++;
                                        ModelService.get("Phonetype", {
                                            cols: "sid,phone_type",
                                            filter: "sbs_sid,eq," + o.get().subsidiarysid,
                                            sort: "phone_type,asc"
                                        }).then(function (t) {
                                            phnType = t;
                                        });
                                        if (newPhn.field != "") {
                                        newPhn.Phone_No = newPhn.field;
                                        newPhn.Primary_Flag = true;
                                        }
                                        if (newPhnO.field != "") {
                                            blnnewPhnO = true;
                                            tflag++;
                                            newPhnO.Phone_No = newPhnO.field;
                                        }
                                    }
                        
                                    var nflag = 0;
                                    var cust_sid = "";
                                    var promise = customer.insert().then(function (data) {

                                        
                                        cust_sid = customer.sid;
    
                                        if (blnnewEml) {
                                            console.log("QUERY SID");
                                            console.log(queryEmlSid);
                                            /*if(emlType){
                                                newEml.Email_type_SID = PrismUtilities.responseParser(emlType)[0].sid;
                                            }else{*/
                                                newEml.Email_type_SID = queryEmlSid;
                                                /*
                                                if(info1.value.length > 0){
                                                    newEml.Email_type_SID = queryEmlSid;
                                                    //console.log("con rfc")
                                                }else{
                                                    //console.log("solo mail");
                                                    newEml.Email_type_SID = "701760141000160124";
                                                    
                                                }*/
                                                
                                                
                                            //}
                                            console.log(newEml.Email_type_SID);
                                            
                                                customer.addEmail(newEml);
                                                nflag = 3;
                                            
                                        }
    
                                        if (blnnewAdd) {
                                            /*if(addType.keys(addType))
                                                newAdd.Address_Type_SID = PrismUtilities.responseParser(addType)[0].sid;
                                            }else{*//*
                                                console.log("tipo de addres :");
                                                //console.log( PrismUtilities.responseParser(addType)[0].sid);
                                                newAdd.Address_Type_SID = "709359109000185471";
                                                if(newAdd.Address_Type_SID){
                                                    console.log("Sid address valido");
                                                    try{
                                                        customer.addAddress(newAdd);
                                                    }catch(err){
                                                        console.log("este es el error : " + err)
                                                    }
                                                    
                                                }*/
                                                //newAdd.Address_Type_SID = queryAdrSid;
                                            //}
                                            newAdd.Address_Type_SID = queryAdrSid;
                                            customer.addAddress(newAdd);
                                
                                            nflag = 1;
                                        }
                                        if (blnnewPhn) {
                                            /*
                                            if(phnType){
                                                newPhn.Phone_Type_SID = PrismUtilities.responseParser(phnType)[0].sid;
                                            }else{*/
                                                newPhn.Phone_Type_SID = queryPhnSid;
                                                if(newPhnO.Phone_Type_SID){
                                                    customer.addPhone(newPhnO);
                                                }
                                            //}
                                            
                                            
                                                //customer.addPhone(newPhn);
                                                nflag = 2;
                                
                                        }
                                        
                                        if (blnnewPhnO) {
                                            /*
                                            if(phnType){
                                                newPhnO.Phone_Type_SID = PrismUtilities.responseParser(phnType)[1].sid;
                                            }else{*/
                                                newPhnO.Phone_Type_SID = queryPhnSid;
                                                if(newPhnO.Phone_Type_SID){
                                                    customer.addPhone(newPhnO);
                                                }
                                                //newPhnO.Phone_Type_SID = "701760145000168691";
                                            //}
                                            
                                            
                                                nflag = 4;
                                            
                                        }

                                        promise.then(function () {

											if (tflag > 1) {
												ModelService.get('Customer', {
													sid: cust_sid
												}).then(function (data) {
													var newCust = data[0];
													if (blnnewPhn && (nflag != 2)) {
														newCust.addPhone(newPhn);
														nflag = 2;
													} else {
														if (blnnewEml && (nflag != 3)) {
															newCust.addEmail(newEml);
															nflag = 3;
														} else {
															if (blnnewPhnO) {
																newCust.addPhone(newPhnO);
																nflag = 4;
															}
														}
													}
												});
												if (tflag > 2) {
													ModelService.get('Customer', {
														sid: cust_sid
													}).then(function (data) {
														var newCust = data[0];
														if (blnnewEml && (nflag != 3)) {
														newCust.addEmail(newEml);
														nflag = 3;
														} else {
															if (blnnewPhnO) {
																newCust.addPhone(newPhnO);
																nflag = 4;
															}
														}
													});
												}
												if (tflag == 4) {
													ModelService.get('Customer', {
														sid: cust_sid
													}).then(function (data) {
														var newCust = data[0];
														newCust.addPhone(newPhnO);
														nflag = 4;
													});
												}
											}
											
											document.getElementById('nombre1').value = "";
											document.getElementById('apellido').value = "";
											document.getElementById('direccion').value = "";
											document.getElementById('ciudad').value = "";
											document.getElementById('comuna').value = "";
											document.getElementById('region').value = "";
											document.getElementById('correo').value = "";
											document.getElementById('telefono').value = "";
											document.getElementById('telefonoO').value = "";
											//ddlSexo.selectedIndex = 0;
											//ddlTipoCliente.selectedIndex = 0;
										})
                                    },
                                        );
                                    
                
                                    formDialog.closeForm('ValidarClienteForm');
                                    deferred.resolve();
                                    $timeout(function() {
                                        $scope.buildQueryVC();
                                      }, 500);
                                    
                                });


                                
                            }catch(error){
                                NotificationService.addAlert("Error al ingresar información de contacto", '1185');
                            }
                        }
                        
                    });
        
                    
        
                } else {
                    NotificationService.addAlert('El email ingresado ya existe', '1185');
                }
            });
        }else {
            NotificationService.addAlert(msgValidation, '1185');
        }

        
    };


    $scope.FormatearInfo1 = function($event){
        var RFC_Ori = $scope.field.service.active.info1;
		var RFC = $scope.field.service.active.info1;
        RFC= formatearRFC(RFC);
         var blnTodoOk=true;
         var msgValidation="";

        var strDigitoRFC = RFC.substr(-1).toUpperCase();
            if (RFC.length > 10) {
            msgValidation = "El campo RFC no puede ser mayor a 10 caracteres. ";
                blnTodoOk = false;
            } else if (RFC.length < 7) {
            msgValidation = "El campo RFC no puede ser menor a 7 caracteres. ";
                blnTodoOk = false;
            } else {
                var numbers = /^[-+]?[0-9]+$/;
                if (!RFC.substring(0, RFC.length - 2).match(numbers)) {
                    msgValidation = "El campo RFC debe contener solonumeros. Solo en el Dígito Verificador puede haber una K.";
                    blnTodoOk = false;
                } else {
                    var intRFC = RFC.substring(0, RFC.length - 2);
                    var Digito;
                    var Contador = 2;
                    var Multiplo;
                    var Acumulador = 0;
                    var RFCDigito;

                    while (intRFC != 0) {
                        var parteentera = (intRFC % 10);
                        Multiplo = parteentera * Contador;
                        Acumulador = Acumulador + Multiplo;
                        intRFC = Math.floor(intRFC / 10);
                        Contador = Contador + 1;
                        if (Contador == 8) {
                            Contador = 2;
                        }

                    }
                    Digito = 11 - (Acumulador % 11);
                    RFCDigito = Digito.toString().trim();
                    if (Digito == 10) {
                        RFCDigito = "K";
                    }
                    if (Digito == 11) {
                        RFCDigito = "0";
                    }
                    if (strDigitoRFC == RFCDigito) {
                        RFC = RFC_Ori;
                    } else {
						msgValidation = "Dígito Verificador del RFC no corresponde.";
                        blnTodoOk = false;
                    }
                }

            }
            if (blnTodoOk==false)
			{
				var element = document.getElementById('info1');
				element.focus();
				RFC = RFC_Ori;
				$scope.field.service.active.info1=formatearRFC(RFC);
				document.getElementById('info1').value=formatearRFC(RFC);
				Toast.Error('Validacion Cliente',msgValidation);
				blnTodoOk = true;
			}
        
        //if ((RFC.indexOf('-')==-1) && (RFC.length>1))
        $scope.field.service.active.info1=formatearRFC(RFC);
		document.getElementById('info1').value=formatearRFC(RFC);
		return false;
    }

    $scope.ValidarInfo2 = function($event){
        var info2 = $scope.field.service.active.info2;

        if ((info2!="PN") && (info2!="E"))
        {
            var element = document.getElementById('info2');
            element.focus();
            Toast.Error('Validacion Cliente',"Por favor complete el campo Tipo Cliente con los siguientes valores PN para personas naturales o E para Empresas");
        }
                

    }
    
}]);
