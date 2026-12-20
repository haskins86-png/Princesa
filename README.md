# La Princesa Ivet i els Unicorns

Joc d'aventures educatiu per a tauleta, per a nenes i nens d'uns 5 anys.
La princesa Ivet cavalca unicorns pel Regne Màgic: salta obstacles, recull diamants i obre les **portes màgiques**
resolent reptes de **lletres majúscules** i **números**.

## Com es juga
- **Toca la pantalla** per saltar (el salt s'ajusta sol per passar l'obstacle; els obstacles grossos es passen fent una volta).
- Els **bolets** fan saltar ben amunt per agafar els diamants del cel.
- Quan l'Ivet arriba a una **porta màgica**, s'atura i surt un repte. Si el resol, la porta s'obre i continua.
- Al final de cada nivell hi ha un castell. No es perd mai: si ensopega, només rebota una mica enrere.

## 30 nivells en 5 mons
Bosc Encantat, Prat de l'Arc de Sant Martí, Regne dels Núvols, Muntanya de Cristall i Castell de les Estrelles.
Cada nivell té de 2 a 5 portes màgiques, que alternen lletres i números.

## Reptes de les portes màgiques
**Lletres:** troba la lletra, amb quina lletra comença, quina lletra falta, munta la paraula, síl·labes i llegeix i tria el dibuix.
**Números:** compta, on n'hi ha més (o menys), sumes, restes (l'Ivet regala objectes als unicorns i queden en gris) i quin número falta.
La dificultat puja amb els mons: paraules més llargues, més lletres per triar i números fins al 15.
El joc recorda les últimes paraules i operacions que han sortit per no repetir-les.

## Els 10 unicorns
Cada 3 nivells es guanya un unicorn nou (al mapa els nivells que en donen tenen 🦄). A l'**Estable** es tria quin unicorn cavalcar.
Alguns tenen poders:
- **Doble salt** (Maduixa, Arc de Sant Martí, Corall): toca un altre cop a l'aire.
- **Imant de joies** (Menta, Mel): els diamants propers van cap a l'Ivet.
- **Vola** (Núvol, Lila, Estrella): mantén el dit a la pantalla mentre baixa.
- **Cristall**: tots els poders.

## Estrelles
1 estrella per acabar el nivell, 1 més per recollir la majoria de diamants i 1 més per obrir totes les portes a la primera.

## Publicar a GitHub Pages
1. Crea un repositori nou (per exemple `princesa-ivet`) i puja-hi tots aquests fitxers a l'arrel.
2. *Settings → Pages → Deploy from branch → main / (root)*.
3. Obre l'adreça a la tauleta. iPad: *Compartir → Afegeix a la pantalla d'inici*. Android: *Instal·la l'aplicació*.

Funciona sense connexió un cop obert. Si actualitzes el joc i surt la versió vella, tanca'l i torna'l a obrir
(o canvia `princesa-ivet-v1` per `princesa-ivet-v2` a `sw.js`).
La veu llegeix els reptes en català si la tauleta té una veu catalana instal·lada.

## Personalitzar (a `game.js`)
- `WRAW`: paraules separades en síl·labes i el seu dibuix (en majúscules).
- `UNIS`: noms, colors i poders dels unicorns.
- `OBJS`: objectes per comptar.
