# conpileta.com

Marketplace local de alquiler de piletas, quinchos y casas por hora.

Los espacios de ejemplo están ubicados en Salta Capital, San Lorenzo, Vaqueros, Cerrillos y La Caldera. Las ubicaciones del mapa son aproximadas y los anuncios son demostrativos.

## Inicio

Requiere Node.js 20 o superior.

```sh
npm start
```

Abrí [http://localhost:3000](http://localhost:3000). Podés cambiar el puerto con la variable `PORT`. No hay dependencias de npm.

## Funciones

- Explorar siete espacios de ejemplo, filtrar por zona y características y consultar el mapa.
- Guardar favoritos en el navegador.
- Publicar espacios y reservar horarios con cálculo de precio y detección de superposiciones.
- Consultar y cancelar reservas desde el mismo navegador.
- Consultar el pase de ingreso y el manual del espacio.

Los datos compartidos se guardan en `data/marketplace.json`. La variable `DATA_DIR` permite elegir otra carpeta. Para conservar las reservas personales, usá el mismo navegador.

Para adaptar una instalación anterior, detené el servidor y ejecutá `node migrate-salta.mjs`. El script conserva las reservas y los anuncios personalizados, y crea una copia de los datos antes de modificar los ejemplos anteriores.

## Alcance

Esta versión está orientada a ejecución local. El pago se realiza al llegar. Los mapas, imágenes de ejemplo, tipografía e iconos dependen de servicios externos y requieren conexión. Para operar públicamente quedan pendientes las cuentas de usuarios, la gestión de anfitriones y la integración con un proveedor de pagos.
