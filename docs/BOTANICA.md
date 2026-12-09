# Elements botànics decoratius (parallax)

Fotos d'**Unsplash** (Unsplash License: ús comercial permès, sense atribució obligatòria; es registra l'autor igualment).
El fons s'ha tret en local amb **rembg** (model isnet-general-use) i s'han netejat vores i ombres. Cap eina de pagament, cap marca d'aigua.
Són imatges **decoratives**: no representen productes reals del catàleg ni de la botiga.
Regenerar: `python3 scripts/process-botanicals.py`. Si hi ha fotos pròpies de Moments, substituir les fonts de `SOURCES`.

| Fitxer(s) | Autor | Foto original |
| --- | --- | --- |
| `cafe-grans.webp`, `cafe-sols.webp` | Nicolas Solerieu | https://unsplash.com/photos/GSnb5l2yc2M |
| `camamilla-flor.webp` | hanna plants | https://unsplash.com/photos/tSJx1gsFY6c |
| `camamilla-tija.webp` | Peter Yang | https://unsplash.com/photos/JoS7hCn6jow |
| `ram-pastel.webp` | Volodymyr Lymariev | https://unsplash.com/photos/cpYD2MQ1DMI |
| `eucaliptus.webp` | Annie Spratt | https://unsplash.com/photos/OTy0mkqc2Yk |
| `lliris.webp` | Jerry Wang | https://unsplash.com/photos/HKaX84_IMmA |
| `roses-grup.webp`, `rosa-sola.webp` | Tatiana Reusche | https://unsplash.com/photos/0qdoRy8KwRg |
| `ram-camp.webp` | Niklas Ohlrogge | https://unsplash.com/photos/74QmIJDTD-c |
| `ram-tulipes.webp` | Grigorii Shcheglov | https://unsplash.com/photos/vr8kXY3KWM8 |

## Pendent
- Herbes aromàtiques i fulles de te: no s'ha trobat cap foto lliure amb prou qualitat; es poden afegir amb fotos pròpies de Moments o d'una font lliure revisada.
- Les fotos del catàleg de mostra (`public/improva`) i aquestes d'ambient provenen de la mateixa font; totes s'han de substituir per fotos reals quan n'hi hagi.

## Retocs posteriors
- `scripts/soften-botanical-edges.py` (s'executa després de `process-botanicals.py`): rampa d'alfa a la vora tallada de l'eucaliptus i del ram de tulipes perquè no es vegi cap tall dur.
- Revisió d'art independent (captures a 390/430/768/1440/1920): reposicionats els grans de cafè (cuina), la margarida i els grans de la costura a tauleta (`hideTablet`), la pila contacte→peu, i eliminat l'eucaliptus fosc sobre verd fosc.

> **Nota:** el component `Botanica` (parallax) s'ha retirat de la web a petició del client. Els assets i el manifest es conserven només per si es vol recuperar; ara no es renderitzen.
