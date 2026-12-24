# CARLO PARFUM — Catálogo de perfumería

## Iniciar en Windows
1. Descomprime `Carlo_Parfum_actualizado.zip`.
2. Abre la carpeta `carlo_parfum_actualizado` en VS Code o en el Explorador.
3. Haz doble clic en `INICIAR_MAISON_ELIXIR.bat`.
4. La primera vez necesita conexión a internet para crear el entorno e instalar Flask.
5. Abre `http://127.0.0.1:5000` en Chrome.
6. Para apagar la tienda, vuelve a la ventana negra y pulsa `CTRL+C`.

## Poner tu video de YouTube en la portada
1. Abre `templates/catalog.html`.
2. Busca `PEGA_AQUI_TU_ENLACE_DE_YOUTUBE`.
3. Reemplaza únicamente ese texto por el enlace normal del video, por ejemplo `https://www.youtube.com/watch?v=XXXXXXXXXXX` o `https://youtu.be/XXXXXXXXXXX`.
4. Guarda el archivo y actualiza la página.

La página reconoce enlaces normales de YouTube, enlaces cortos `youtu.be`, Shorts y enlaces `/embed/`. El video intenta reproducirse automáticamente, en silencio y en bucle, sin controles visibles. No necesitas descargarlo ni guardarlo en tu computador. Usa un video público o no listado que permita la reproducción insertada; algunos videos de YouTube tienen la inserción bloqueada por su propietario. En móviles o según la configuración del navegador, la reproducción automática puede estar limitada.

## Funciones incluidas
- Catálogo de 96 perfumes con búsqueda y filtros.
- Fotografías y nombres que abren la ficha individual del perfume.
- Fichas con descripción, notas, ocasión y recomendación orientativa.
- Reseñas con calificación de 1 a 5 estrellas y comentarios.
- Reseñas compartidas entre visitantes mediante SQLite (`reviews.db` se crea automáticamente al iniciar la aplicación).
- Bolsa de compras y consulta por WhatsApp.
- Diseño adaptable a computador y celular.
- Retrato enviado para la sección inferior de la página.

## Importante antes de publicar
Las reseñas se almacenan en el archivo local `reviews.db`; conserva ese archivo para no perderlas. Si publicas la tienda en un hosting, el servidor debe permitir almacenamiento persistente o debes configurar una base de datos externa. Las reseñas no tienen todavía un panel de moderación.

Verifica con el fabricante o distribuidor las notas y descripciones antes de publicarlas como información definitiva. Completa también precios, disponibilidad, envíos, cambios y políticas comerciales.


## Novedades Z-MEN (23/12/2026)
- Apartado **Los que más TOP** con las siete imágenes promocionales suministradas. Los productos existentes enlazan a su ficha; Invictus abre WhatsApp para consultar disponibilidad porque no aparece en `products.json`.
- Test de personalidad con preferencias de aroma, género y ocasión. Las recomendaciones se generan únicamente con perfumes que ya están en el catálogo.
- Galería visual de fragancias y llamada a la acción **Cómpralo ya** conectada al WhatsApp +57 301 045 2852.
- Efectos de destellos dorados y brillo elegante al pasar por las tarjetas TOP, con ajustes para dispositivos móviles y usuarios que prefieren movimiento reducido.
- Nueva imagen decorativa negro y oro con cobra para el fondo de la sección TOP.

Las imágenes de la galería son piezas visuales de producto; no se presentan como fotografías ni recomendaciones de celebridades.
