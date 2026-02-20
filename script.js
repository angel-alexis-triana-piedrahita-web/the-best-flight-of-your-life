
function guardarViaje(){
    let destino = document.getElementById("destino").value;
    let fecha = document.getElementById("fecha").value;

    if(destino === "" || fecha === ""){
        alert("Completa los datos");
        return;
    }

    let li = document.createElement("li");
    li.innerText = destino + " - " + fecha;
    document.getElementById("lista").appendChild(li);

    document.getElementById("destino").value = "";
    document.getElementById("fecha").value = "";
}