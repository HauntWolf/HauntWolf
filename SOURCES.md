# Asset and UI sources

## Open geographic data

The globe UI identifies its boundary data as Natural Earth 1:10m. Natural Earth map data is public domain:

- Dataset: [Natural Earth Admin 0 - Countries](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/)
- Terms: [Natural Earth terms of use](https://www.naturalearthdata.com/about/terms-of-use/)
- Suggested credit: “Made with Natural Earth.”
- The country hover outline is drawn from the bundled country polygon boundaries; the night tint is a UI-only color treatment and does not alter the imagery source.

The bundled `assets/natural-earth-countries.js` has no version or conversion metadata. Confirm its precise source/version before describing the bundled conversion as a specific Natural Earth release.

## Local 3D globe library and textures

- `assets/vendor/globe.gl.min.js`: Globe.gl, MIT License. [Official project](https://github.com/vasturiano/globe.gl)
- `assets/earth-night.jpg` and `assets/earth-topology.png`: bundled example textures distributed with the Three-globe project. Verify and preserve the upstream texture credits before commercial redistribution.
- The local copy replaces remote CDN/runtime texture requests, so globe assets remain available without a third-party network request.
- High-detail 3D satellite imagery is streamed as XYZ tiles from the [Esri World Imagery map service](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer). It requires an internet connection; the local globe texture remains available offline. The service reports imagery credits as: “Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community.” Tile coverage and resolution vary by location. Follow the [Esri service terms](https://goto.arcgisonline.com/maps/World_Imagery) when publishing or using the imagery.
- The interactive globe requests imagery tiles up to level 21 and uses a higher renderer pixel ratio for sharper display. The source service offers higher levels in some places, but the available source imagery—not the configured tile maximum—ultimately limits actual detail.

## Project UI and artwork

`styles.css` and `app.js` contain the site’s custom, dependency-free UI, HUD, and animation code. No remote font, icon, or framework CDN is required.

The images that were already present in `assets/` before the campaign photographs were added have not been independently cleared. Their filenames do not identify their author or license, so this project does not claim that they are open source or cleared for redistribution. Confirm their provenance and usage rights before publishing or reusing them outside this project.

- `assets/ZQ Cyber Operative.jpg`: supplied by the site owner for the fictional ZQ personnel profile.

## Mission location photographs

The following Wikimedia Commons photographs are bundled for the fictional mission location data core:

- `mission-moscow.jpg`: “Moscow, Aerial view over Moscow, Russia,” Vyacheslav Argenberg, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- `mission-sochi.jpg`: “Sochi Olympic Park ASTER image,” ASTER on Terra spacecraft, public domain.
- `mission-baghdad.jpg`: “Aerial image showing flood in Baghdad, 1954,” author unknown, public domain. This is a historical location photograph.
- `mission-aceh.jpg`: “Banda Aceh, Indonesia - view,” Arto Marttinen, [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- `mission-merauke.jpg`: “Merauke skyline,” compiled by Nyanardsan from photographs by the Government of Merauke Regency and Cabinet Secretary of the Indonesian Republic, public domain.
- `mission-jakarta.jpg`: “Jakarta, Capital City of Indonesia,” Jakartadunia, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

Source pages:

- https://commons.wikimedia.org/wiki/File:Moscow,_Aerial_view_over_Moscow,_Russia.jpg
- https://commons.wikimedia.org/wiki/File:Sochi_Olympic_Park_ASTER_image.jpg
- https://commons.wikimedia.org/wiki/File:Aerial_image_showing_flood_in_Baghdad,_1954.jpg
- https://commons.wikimedia.org/wiki/File:Banda_Aceh,_Indonesia_-_view.jpg
- https://commons.wikimedia.org/wiki/File:Merauke_skyline.jpg
- https://commons.wikimedia.org/wiki/File:Jakarta,_Capital_City_of_Indonesia.jpg

## Operation Black Veil campaign photographs

These six photographs are bundled as local city-node images and credited in the globe data core. The missions and campaign narrative are fictional; the photographs depict real locations.

- `assets/campaign-rotterdam.jpg`: “Maasvlakte at night,” SkywalkerPL, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Maasvlakte_at_night.jpg)
- `assets/campaign-sarajevo.jpg`: “Sarajevo Panorama 2022,” Adnan Mahmutovic (Felky), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Sarajevo_Panorama_2022.jpg)
- `assets/campaign-constanta.jpg`: “Constanta-romania-may-2017-port-0012,” Commander, U.S. Naval Forces Europe-Africa/U.S. 6th Fleet (photo by MC1 Sean Spratt), U.S. government work / public domain. [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Constanta-romania-may-2017-port-0012.jpg)
- `assets/campaign-istanbul.jpg`: “Bosphorus Bridge at night,” Andrey Filippov, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Bosphorus_Bridge_at_night.jpg)
- `assets/campaign-trieste.jpg`: “Trieste port 01,” Andrzej Otrębski, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Trieste_port_01.jpg)
- `assets/campaign-brussels.jpg`: “Night skyline above Rue de la Fourche, Brussels, 2013,” DimiTalen, [CC0](https://creativecommons.org/publicdomain/zero/1.0/). [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Night_skyline_above_Rue_de_la_Fourche,_Brussels,_2013.jpg)

## Operation Red Hunt campaign photographs

These additional photographs distinguish Red Hunt's Russian city nodes from the separate Clean House Moscow archive. The campaign is fictional; the photographs depict real locations.

- `assets/campaign-red-hunt-moscow.jpg`: “Moscow, Evolution Tower at night (45726959834),” Andrey Filippov, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Moscow,_Evolution_Tower_at_night_(45726959834).jpg)
- `assets/campaign-red-hunt-st-petersburg.jpg`: “Russia (St.Petersburg) Great view of city landmarks from the Neva River (37003427996),” Güldem Üstün, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Russia_(St.Petersburg)_Great_view_of_city_landmarks_from_the_Neva_River_(37003427996).jpg)

## Publishing with GitHub Pages

The workflow at `.github/workflows/pages.yml` publishes the static site whenever changes are pushed to `main`, or when manually started from the Actions tab.

1. Create an empty GitHub repository, then clone it to your computer with GitHub Desktop or `git clone`.
2. Copy `index.html`, `styles.css`, `app.js`, the `assets/` directory, and `.github/workflows/pages.yml` into the cloned repository. The `haunt-wolf-preview*.png` files are not needed for the published site.
3. Commit and push the files to the `main` branch from GitHub Desktop or the command line. This avoids the GitHub web uploader's per-file size limit.
4. In the repository, open **Settings → Pages** and set the build/deployment source to **GitHub Actions**. The workflow deploys when changes are pushed to `main`; after it succeeds, GitHub shows the public URL under **Settings → Pages**. For a project repository, the usual address is `https://<username>.github.io/<repository>/`.

The repository and deployed site are public when using GitHub Pages on GitHub Free. Do not upload secrets or private information.
