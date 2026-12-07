# Ondas de amor · Волны любви · Onde d'amore

Página oficial de la novela de Roberto Fader (Роберт Фадер) y de su música (Luis Fader), en tres idiomas: ruso, español e italiano. Cada idioma muestra sus propias novelas y su propia banda sonora.

Dirección: https://luisfader.github.io/ondasdeamor/ (se puede entrar directo a un idioma con `#/ru`, `#/es` o `#/it`).

## Qué hay

- **Portada** con el título animado y ondas de luz turquesa y rosa que se mueven sobre la imagen de fondo de cada idioma. Cuando suena música, las ondas reaccionan al ritmo y cambian de color según la canción.
- **Historia**: presentación de la novela en cada idioma, con enlaces a las versiones en los otros dos.
- **Novelas**: RU — seis partes de «Волны любви» («Лабиринт забвения» está oculta por ahora; para mostrarla, volver a agregar su slug en `ORDER` de la herramienta que genera `js/data.js`); ES — «Ondas de amor»; IT — «Onde d'amore» 1, 2 (libro-juego) y 3. Cada una tiene su ficha (portada, descripción, índice) y un **lector propio**: los capítulos se cargan desde LitFader, con tamaño de letra, tres temas (noche, sepia, claro), índice, progreso guardado y, si el capítulo tiene canción, un botón para escucharla. En el libro-juego las elecciones funcionan dentro del lector.
- **Música**: RU — los cinco discos de «Волны любви» (54 pistas); ES — «Ondas de amor» (8); IT — «Onde d'amore» (20). Un escenario con **16 efectos visuales** que reaccionan al sonido: ondas de amor, lluvia, lluvia de la discordia, tormenta con relámpagos al ritmo, penumbra de la fortaleza, amanecer sobre Verdegrado, cielo estrellado con la constelación del zorro, pétalos y corazones, luz de luna, mar, aurora, rosetón, hojas de otoño, luciérnagas y la máscara (espejo de camerino con el rostro de Natalia enmascarada, para «Маска сладкого обмана») y el espejismo dibujado (un dibujo a lápiz que se traza solo y ondula, para «Нарисованные миражи»). Cada canción tiene el suyo (por su título o su ánimo), sin repetir dos seguidos; tocando el escenario o «Cambiar efecto» se cambia. Letras que cada oyente desplaza a su ritmo (con el dedo, la rueda o la barra), modo de pantalla completa y un mini reproductor que sigue sonando mientras se navega o se lee.
- **Personajes** y **Galería** de ilustraciones de las novelas.
- **Radio** (`radio/`, https://luisfader.github.io/ondasdeamor/radio/): página aparte con una sola emisora, 88.1, que transmite las canciones de los tres idiomas (ruso, italiano y español) repartidas a lo largo de la emisión. Arriba se elige el idioma de los textos (RU, IT, ES) sin cortar la música; el dial y los colores muestran en qué idioma es la canción que suena. Es una radio en directo de verdad: según la hora, todos los oyentes oyen la misma canción en el mismo segundo, y no se puede adelantar, retroceder ni elegir canción (solo encender/apagar y volumen). Al volver a encender, se entra en el punto que suena en ese momento. Disco que gira con la portada (sin efectos que procesen el sonido: el audio suena directo, para evitar estática y cortes), lista de lo que viene (con hora) y de lo que acaba de sonar, letras y fondo con ilustraciones. No guarda archivos propios: la música sale de `js/data.js` (luisfadermusica y compañía) y las ilustraciones se cargan directamente de `luisfader/litmir`. Se entra con un idioma con `radio/#/ru`, `#/it` o `#/es`.

## Archivos

```
index.html        la página
css/style.css     el diseño
js/data.js        novelas, discos y galería (generado)
js/i18n.js        textos en ruso, español e italiano y personajes
js/fx.js          los efectos visuales
js/app.js         lector, reproductor, idiomas y rutas
radio/            la radio (index.html, radio.css, radio.js)
audio/audioroman/ audiorromán: un mp3 por capítulo (audio/audioroman/<slug>/01.mp3…)
img/              portadas, fondos, personajes, galería e íconos
```

## De dónde sale cada cosa

- Textos de los capítulos e imágenes dentro de ellos: `luisfader/litmir` (https://luisfader.github.io/litmir/novels/…).
- Canciones y letras: las mismas direcciones que usa `luisfader/luisfadermusica` (sus propios `audio/` y `letras/`, y los sitios `volny`, `ondedamore` y `podcasts`).
- Como todo está en luisfader.github.io, el espectro en vivo funciona. Si alguna vez no pudiera leerse el sonido, los efectos siguen moviéndose con un pulso propio.

## Para actualizar

`js/data.js` se arma a partir de `novels/catalog.json` de litmir y de `data.js` de luisfadermusica. Si se agrega una parte nueva o una canción, hay que sumarla a esos archivos y volver a generar `js/data.js` (o editarlo a mano: es una lista de novelas, discos y pistas por idioma). Cada pista puede llevar `fx` con el nombre de un efecto para fijarlo.

## Audiorromán

Los capítulos grabados van en `audio/audioroman/<slug>/NN.mp3` (normalizados a −16 LUFS) y se anotan en la novela de `js/data.js` con `"au": {"01.md": "audio/audioroman/<slug>/01.mp3"}`. El lector muestra entonces el botón «🎧 Слушать главу» (suena en el mini reproductor) y el índice marca el capítulo con 🎧. Primero: «Волны любви», capítulo 1 «Кафе в центре» (2026-12-07). El mismo capítulo suena en la emisora «Волны любви» de Radio Fader.
