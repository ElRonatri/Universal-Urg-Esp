Versión **compacta y aparte**, pensada para computadores con pocos recursos: solo guarda textos de indicaciones por enfermedad, con un perfil por médico. Windows 10/11 de 64 bits.

No reemplaza a la app completa **Urgencias Molina** (calculadoras, dosis, interacciones, alta, apoyo diagnóstico), que se sigue descargando en sus propios releases (`v0.2.0` y siguientes). Ambas se pueden instalar en el mismo computador; no comparten datos.

> **Herramienta de apoyo: no reemplaza el criterio clínico. Verifique siempre las dosis.** Los textos los escribe cada médico; la app no trae indicaciones precargadas. No guarde datos de pacientes.

## Descargas

- **`Indicaciones-Molina-…-instalador.exe`**: instala para el usuario (sin permisos de administrador) y crea un acceso directo. Si el equipo no tiene WebView2, lo instala.
- **`Indicaciones-Molina-…-portable.exe`**: se ejecuta sin instalar. Si junto al .exe existe una carpeta llamada `datos`, guarda ahí las indicaciones (útil en un pendrive); si no, en la carpeta de datos del usuario.

El portable usa el WebView2 que viene con Windows 10/11 actualizados. En un Windows 10 sin actualizar que no lo tenga, use el instalador.

## Uso

- Izquierda: buscador (Ctrl+F) y listado de enfermedades; busca en el nombre y en el texto. "+ Agregar enfermedad" usa lo escrito en el buscador como nombre.
- Derecha: el texto de la enfermedad elegida. Se guarda solo al dejar de escribir; Ctrl+S guarda de inmediato. "Copiar" lo deja en el portapapeles.
- Tema: botón "Tema" para elegir Sistema (sigue a Windows), Oscuro o Claro.
- Perfil: cada médico tiene sus propias enfermedades e indicaciones.
- Importar/Exportar: un perfil completo, una o varias enfermedades, o un respaldo de todos los perfiles (archivos `.json`). Al importar, si una enfermedad ya existe se elige omitirla, reemplazarla o agregarla como copia.

## Al abrirlo por primera vez

El programa no está firmado digitalmente, por lo que Windows SmartScreen puede mostrar "Windows protegió su PC". Haga clic en **Más información → Ejecutar de todas formas**.

## Privacidad

Funciona sin internet y no hace conexiones externas. Todo queda en un archivo `indicaciones.json` en ese computador, con una copia de respaldo del guardado anterior (`indicaciones.bak.json`).
