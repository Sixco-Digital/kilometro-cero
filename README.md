# Kilómetro Cero · SIXCO Arenas

Todo lo necesario para planificar un viaje seguro.
Portal para choferes y transportes de la Operación Arenas–YPF. Una iniciativa de Excelencia Operacional SIXCO.

- `index.html`: la página. Los datos editables están en el objeto `DATA` al final del archivo.
- `assets/`: logo, sellos e imágenes.
- `juego/`: juego "Ruta Segura" (seguridad en ruta y en planta, con puntaje y ranking). Para el ranking compartido, publicar `juego/servidor/Code.gs` como app web de Apps Script y pegar la URL `/exec` en `ENDPOINT` dentro de `juego/index.html`. Sin URL, el ranking queda guardado en cada celular.
