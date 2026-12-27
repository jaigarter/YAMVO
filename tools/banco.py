#!/usr/bin/env python3
"""El banco de Yamvo: elige, corta y empaqueta los packs de SampleRadar (MusicRadar).

Aquí no se fabrica ningún sonido. Lo único que se hace con cada grabación es:
  - cortarla justo al compás, sumando la cola natural al principio para que el bucle no se note;
  - bajarla si roza el tope, y guardarla en MP3 de máxima calidad (los golpes, en WAV);
  - medir su nivel y su tono para saber con qué casa.

Uso:  1. python3 tools/baja.py CARPETA     baja los packs de su web oficial
      2. python3 tools/cata.py             mide todos los archivos (desde CARPETA; deja cat/PACK.json)
      3. python3 tools/banco.py CARPETA SALIDA   elige, corta y crea el banco; se copia a bank/
La licencia de SampleRadar deja usar los sonidos en tu música, pero no repartirlos: bank/ no va al repositorio."""
import json, os, re, subprocess, sys, urllib.request
from collections import OrderedDict, defaultdict
from multiprocessing import Pool
import numpy as np

SR = 44100
# pack: (código, género, nombre, [(expresión sobre carpeta/archivo, papel, variantes por grupo, tope)])
P = OrderedDict()
def pack(k, cod, gen, nom, *r): P[k] = (cod, gen, nom, r)
B, T, K, C, PR = 'bateria', 'tops', 'bombo', 'caja', 'perc'

pack('deep-house', 'dh', 'House', 'Deep house', (r'12[04]bpm/.*KickSnr', K, 1, 9), (r'12[04]bpm/.*Tops', T, 1, 9), (r'12[04]bpm/.*Beat[ABC][-_]\d+', B, 1, 9), (r'12[04]bpm/.*Bass', 'bajo', 1, 20), (r'12[04]bpm/.*Fadapad', 'pad', 1, 9), (r'12[04]bpm/.*(Cloaker|RushArp)', 'sinte', 1, 20))
pack('retro-house', 'rh', 'House', 'Retro house', (r'Beat \d+ No Kick', T, 1, 12), (r'Beat \d+ Full', B, 1, 12), (r'House Piano', 'piano', 1, 26), (r'FX Piano', 'piano', 1, 3), (r'Organ chops', 'organo', 1, 16), (r'Organ Bass', 'bajo', 1, 5), (r'SH101 Bass', 'bajo', 1, 12), (r'(Digi|Smooth) Bass', 'bajo', 1, 12), (r'SH101 Arp', 'sinte', 1, 9), (r'Synth Loop', 'sinte', 1, 6), (r'Strings', 'cuerdas', 1, 2), (r'/FX/', 'efecto', 1, 10))
pack('jacking-house', 'jk', 'House', "Jackin' house", (r'Beats/Jackin_Beat\d+[ac]\(', B, 1, 20), (r'Beats/Jomox_Bonus\d+[a]\(', B, 1, 8), (r'Jackin_Bass', 'bajo', 1, 18), (r'Jackin_Synth', 'sinte', 1, 14), (r'JJJack', 'voz', 1, 4))
pack('vintage-house-techno', 'vh', 'House', 'Vintage house', (r'12[05]bpm/Neutral.*Mix', B, 3, 9), (r'12[05]bpm/Neutral.*Tops', T, 2, 6), (r'12[05]bpm/Neutral.*SnrClap', C, 1, 3), (r'12[05]bpm/Neutral.*Perc', PR, 2, 6), (r'12[05]bpm/VTH_.*Bass', 'bajo', 1, 24), (r'(Chord|Synth|Stab|Pad|Key).*12[05]bpm/', 'sinte', 1, 20))
pack('house', 'ho', 'House', 'House a pleno día', (r'HO_Beat[A-E]\d', B, 3, 15), (r'RollSnare', 'relleno', 2, 2), (r'/Bass/', 'bajo', 2, 20), (r'Piano|EPI', 'piano', 3, 9), (r'Pad', 'pad', 2, 8), (r'Lead|Noisum|Rippler', 'sinte', 2, 12))
pack('french-house-chillout', 'fh', 'House', 'French house', (r'12[08]bpm/.*_(HatClap|Hats|Tops|NoKick)', T, 1, 8), (r'12[08]bpm/.*(KickSnare|KikSnrTom)', K, 1, 8), (r'12[08]bpm/Beats/FHC_Beat[A-D]_\d+-\d+\.', B, 1, 8), (r'12[08]bpm/.*Bass', 'bajo', 1, 18), (r'12[08]bpm/.*Pad', 'pad', 1, 18), (r'12[08]bpm/.*Arp', 'sinte', 1, 18))
pack('nu-disco', 'nd', 'House', 'Nu disco', (r'125bpm.*(BeatMix[A-C])', B, 3, 9), (r'125bpm.*Main Beats', B, 3, 6), (r'125bpm.*Break', 'relleno', 2, 4), (r'125bpm.*Bass/', 'bajo', 1, 15), (r'125bpm.*Guitar', 'guitarra', 2, 6), (r'125bpm.*(Sweep|Drop)', 'efecto', 2, 5))
pack('minimal-house', 'mh', 'House', 'Minimal house', (r'12[0-6]bpm/beat', B, 2, 14), (r'12[0-6]bpm/perc', PR, 1, 14), (r'12[0-6]bpm/bass', 'bajo', 2, 14), (r'12[0-6]bpm/synth', 'sinte', 2, 14))
pack('nu-balearic', 'nb', 'House', 'Balearic', (r'Beats/Balearic_\d+[a]', B, 1, 14), (r'Basslines', 'bajo', 1, 16), (r'Loops/', 'sinte', 1, 22))
pack('italodisco', 'id', 'House', 'Italo disco', (r'LK 0[13].*Beat', B, 2, 8), (r'LK 0[13].*Perc', PR, 1, 4), (r'LK 0[13].*Bass', 'bajo', 2, 8), (r'LK 0[13].*Pad|LK 01.*Amb', 'pad', 1, 5), (r'LK 0[13].*(Arp|Lead|Poppy)', 'sinte', 2, 12))
pack('feelgood', 'fg', 'House', 'Feelgood', (r'Loops/', 'sinte', 1, 22), (r'Harp', 'arpa', 9, 10))
pack('vince-watson', 'vw', 'Techno', 'Detroit de Vince Watson', (r'Patterns', B, 2, 5), (r'Bassline', 'bajo', 2, 5), (r'hooks', 'sinte', 2, 14), (r'Strings', 'cuerdas', 2, 8), (r'Keys and|stabs', 'acorde', 2, 10), (r'Percussion', PR, 1, 5))
pack('uk-garage', 'uk', 'Garage', 'UK garage', (r'(128|130|132)bpm.*GA_Beat[CDE]\d', B, 5, 15), (r'130bpm.*GA_BeatnPerc', B, 3, 3), (r'GA_PercE', PR, 3, 3), (r'(130|132)bpm.*Bass/', 'bajo', 2, 12), (r'(130|132)bpm.*Synths/', 'sinte', 1, 18))
pack('nu-garage', 'ng', 'Garage', 'Nu garage', (r'Beat\d+_NoKick', T, 1, 18), (r'Beat\d+_Full', B, 1, 18), (r'Bass_Loop', 'bajo', 1, 18), (r'Sub_Loop', 'bajo', 1, 7), (r'Org_loop', 'organo', 1, 4), (r'Pad_loop', 'pad', 1, 10), (r'Synth_Loop', 'sinte', 1, 20), (r'Vocal_Cuts', 'voz', 1, 10))
pack('swung-and-skippy', 'sk', 'Garage', 'Swing y saltito', (r'Skippy Beat \d+a', B, 1, 10), (r'MPC Swing \d+a', B, 1, 12), (r'Roland TR-8S? \d+a|Roland TR.*a ', B, 1, 6), (r'Swung Hats/Hats', T, 1, 8))
pack('90s-hip-hop', 'hh', 'Hip hop', 'Hip hop 90', (r'Beat_0\d.*Drums_(Conga|Shaker|Perc)|Tapper', PR, 1, 9), (r'Beat_0\d\(+\d+BPM\)/Beat_?\d+_Drums', B, 1, 20), (r'Beat_0\d\(+\d+BPM\)/.*Bass', 'bajo', 1, 12), (r'Beat_0\d\(+\d+BPM\)/.*Guitar', 'guitarra', 1, 9), (r'Beat_0\d\(+\d+BPM\)/.*(EPO|EP\.|Keys|Piano)', 'rhodes', 1, 9), (r'Beat_0\d\(+\d+BPM\)/.*Org', 'organo', 1, 5), (r'Beat_0\d\(+\d+BPM\)/.*(Flute|Horn|Blow)', 'metal', 1, 9), (r'Beat_0\d\(+\d+BPM\)/.*(Atmos|Stab|Gong)', 'acorde', 1, 9), (r'Bonus_Beat', B, 1, 12), (r'/Loops/.*(Drum|Beat|Break)', B, 1, 8), (r'/Loops/.*Bass', 'bajo', 1, 12), (r'/Loops/', 'sinte', 1, 24), (r'Special_Sauce/Crackle', 'textura', 1, 3), (r'Special_Sauce', 'efecto', 1, 12))
pack('hiphop', 'hk', 'Hip hop', 'Hip hop de estudio', (r'Beats/BeatK0\d', B, 2, 30), (r'Bass/', 'bajo', 1, 16), (r'Guitar/', 'guitarra', 1, 10), (r'Keys/', 'rhodes', 1, 8), (r'Synth/', 'sinte', 1, 8))
pack('hip-hop-essentials', 'he', 'Hip hop', 'Esenciales', (r'Beats/Beat \d+a', B, 1, 5), (r'Bonus Beat', B, 1, 18), (r'(DMX|DX) Beat \d+a', B, 1, 8), (r'Beats/Beatbox', 'beatbox', 1, 5), (r'Loops/Bass', 'bajo', 1, 14), (r'Loops/Piano', 'piano', 1, 9), (r'Cut up|Muted|Loops/Synth', 'sinte', 1, 11), (r'Scratch', 'efecto', 6, 6), (r'Single Shots/Stab', 'acorde', 17, 17))
pack('crate-digger', 'cd', 'Hip hop', 'Rebuscando vinilos', (r'(85|90|95|100)bpm/CD_Drums', B, 7, 22), (r'(85|90|95|100)bpm/CD_Bass', 'bajo', 5, 17), (r'(85|90|95|100)bpm/CD_Guitar', 'guitarra', 5, 18), (r'(85|90|95|100)bpm/CD_Keys', 'rhodes', 5, 16), (r'(85|90|95|100|110)bpm/CD_Orch', 'cuerdas', 3, 7), (r'(85|90|95|100)bpm/CD_Synth', 'sinte', 4, 12), (r'(85|90|95|100)bpm/CD_Perc', PR, 3, 9), (r'Vinyl Loop', 'textura', 4, 4))
pack('cosmic-soul', 'cs', 'Hip hop', 'Cosmic soul', (r'Beat[ABC]\d+-', B, 4, 12), (r'(FlaredBass|FlekBass|RangBass|SubRub|JenGerm)\d+[A-G]-', 'bajo', 2, 10), (r'(RhodDuck|Squwab)\d+[A-G]-', 'rhodes', 3, 6), (r'(Memmoo|Weedolla|ArpNoo|Padisto)\d+[A-G]-', 'sinte', 3, 12))
pack('loved-up', 'lu', 'Soul y funk', 'Noche de soul', (r'/BeatD?[A-F]?\d*', B, 3, 18), (r'/[A-Z]?[A-Za-z]*Bass[A-F]\d+', 'bajo', 3, 18), (r'EPiano|Rhodes', 'rhodes', 3, 9), (r'Organ', 'organo', 2, 6), (r'Strings', 'cuerdas', 3, 6), (r'Guitar|Guit', 'guitarra', 2, 16), (r'Harpsi|Synth|Pad|Brass|Clav', 'sinte', 2, 8))
pack('vinyl-style', 'vy', 'Hip hop', 'Breaks de vinilo', (r'Drumloops/', B, 1, 22), (r'Crackle/', 'textura', 2, 3))
pack('drum-break', 'db', 'Hip hop', 'Breaks de batería', (r'Clean Breaks', B, 1, 22))
pack('lo-fir', 'lo', 'Hip hop', 'Lo-fi', (r'S900 Beat', B, 8, 8), (r'Disco sampler/Beat', B, 5, 5), (r'Bass Loop', 'bajo', 7, 7), (r'Odd [Ss]ampled', 'sinte', 10, 10))
pack('downtempo-dreams', 'dt', 'Hip hop', 'Downtempo', (r'80bpm/.*Bass', 'bajo', 1, 10), (r'80bpm/.*(Guitar)', 'guitarra', 1, 8), (r'80bpm/.*(Org)', 'organo', 1, 8), (r'80bpm/', 'sinte', 1, 24))
pack('soul-funk', 'sf', 'Soul y funk', 'Soul y funk', (r'SF_Beat[ABCD]\d', B, 4, 16), (r'Bass', 'bajo', 1, 14), (r'Rhodes', 'rhodes', 4, 5), (r'Organ|Clav', 'organo', 2, 8), (r'(Chop|Chow|Clean|Lead|PhaseLead|Guitar[AB]?)G?', 'guitarra', 1, 20))
pack('sampled-funk-soul', 'ss', 'Soul y funk', 'Funk muestreado', (r'Drums', B, 3, 14), (r'Tamb', PR, 1, 4), (r'/Bass/', 'bajo', 2, 14), (r'/Guitar/', 'guitarra', 2, 14))
pack('dusty-funk', 'df', 'Soul y funk', 'Funk con polvo', (r'(95|110)bpm/DF_Beat[A-D]_', B, 2, 14), (r'(95|110)bpm/DF_(JaBass|PegBass|RayMutron)_\d+-[ACDEG]\.', 'bajo', 1, 24), (r'(95|110)bpm/.*(Strat|Tele)_\d+-[ACDEG]\.', 'guitarra', 1, 20))
pack('funk', 'fk', 'Soul y funk', 'Banda de funk', (r'[Dd]rum|Beat', B, 2, 16), (r'(90|110|120)bpm.*Bass/', 'bajo', 1, 12), (r'(90|110|120)bpm.*(Clav|Electric)', 'rhodes', 1, 12), (r'(90|110|120)bpm.*Organ', 'organo', 1, 6), (r'(90|110|120)bpm.*/Piano', 'piano', 1, 4), (r'(90|110|120)bpm.*Guitar', 'guitarra', 1, 12), (r'(90|110|120)bpm.*Mono', 'sinte', 1, 8))
pack('jazz-club', 'jc', 'Jazz', 'Club de jazz', (r'(95|110|120)bpm.*Beat[ABC]\d', B, 2, 16), (r'(95|110|120)bpm.*Bass', 'bajo', 1, 8), (r'(95|110|120)bpm.*Guitar', 'guitarra', 1, 8), (r'(95|110|120)bpm.*EPiano', 'rhodes', 1, 8), (r'(95|110|120)bpm.*/JC_Piano', 'piano', 1, 8), (r'(95|110|120)bpm.*Organ', 'organo', 1, 8))
pack('jazz-groove', 'jg', 'Jazz', 'Jazz de madrugada', (r'140.*Keys_', 'piano', 1, 14), (r'(140|160).*Guitar_loop', 'guitarra', 1, 14), (r'(140|160).*DrumLoop', B, 1, 12), (r'(140|160).*Brushed', B, 1, 6), (r'Jazzy_Chunk', 'piano', 1, 10), (r'Jazz_Fill', 'relleno', 1, 6), (r'Stray_Chord', 'guitarra', 1, 8))
pack('jazz-keyboard', 'jy', 'Jazz', 'Teclas de jazz', (r'(85|110|120|128)bpm/JK_AcPiano', 'piano', 1, 18), (r'(85|110|120|128)bpm/JK_ElPiano', 'rhodes', 1, 22), (r'(85|110|120)bpm/JK_Organ', 'organo', 1, 12), (r'JK_AcPiano1_Chord', 'acorde', 1, 24), (r'JK_ElPiano[13]_Chord', 'acorde', 1, 30))
pack('funk-keys', 'fy', 'Soul y funk', 'Teclas de funk', (r'(85|95|105|110)bpm/.*(Epi|Conti)', 'rhodes', 1, 16), (r'(95|105|110)bpm/.*Organ', 'organo', 1, 10), (r'(95|105|110)bpm/.*Brass', 'metal', 1, 12), (r'(95|105|110)bpm/.*(Mono|Poly)', 'sinte', 1, 10))
pack('yacht-rock', 'yr', 'Soul y funk', 'Yacht rock', (r'\d+bpm/', 'guitarra', 1, 30), (r'(PhaseStrat|VibeMaster)_Chord', 'acorde', 1, 16))
pack('lounge', 'lg', 'Soul y funk', 'Lounge', (r'Beat', B, 2, 12), (r'Bass|Fretless|Wodge', 'bajo', 1, 6), (r'Lines|Guitar', 'sinte', 1, 18))
pack('techno-125bpm', 't5', 'Techno', 'Techno 125', (r'TechBeatA125-', B, 5, 5), (r'Bassline', 'bajo', 1, 8), (r'Synths', 'sinte', 2, 12))
pack('techno-130bpm', 't0', 'Techno', 'Techno 130', (r'TechBeat[A-Z]130-', B, 4, 8), (r'Bassline', 'bajo', 1, 8), (r'Synths', 'sinte', 1, 8))
pack('warehouse-techno', 'wt', 'Techno', 'Nave industrial', (r'Kick\w*Loop', K, 2, 8), (r'ClapLoop|SnareLoop', C, 1, 6), (r'HatLoop|CymbalLoop', T, 2, 9), (r'PercLoop', PR, 2, 10), (r'FXLoop', 'textura', 1, 4))
pack('303-style-acid', 'ac', 'Techno', 'Ácido 303', (r'12[58]bpm|.', 'sinte', 1, 26))
pack('roland-sh101', 's1', 'Techno', 'SH-101', (r'FX', 'efecto', 1, 8), (r'.', 'sinte', 1, 26))
pack('moog-synth', 'mg', 'Techno', 'Moog', (r'Moog Bass', 'bajo', 1, 18), (r'Arpegg', 'sinte', 1, 9), (r'Synth Loop', 'sinte', 1, 18), (r'Sweep', 'efecto', 1, 8))
pack('90s', 'ra', 'Techno', 'Rave 90', (r'(130|134).*Beat', B, 1, 12), (r'(130|134).*Break', B, 1, 4), (r'(130|134).*Bass', 'bajo', 1, 12), (r'(130|134).*Nova', 'sinte', 1, 10), (r'(130|134).*Synth', 'sinte', 1, 20))
pack('trap', 'tr', 'Trap y grime', 'Trap', (r'Beat\d+_NoKick', T, 1, 8), (r'Beat\d+_Full', B, 1, 12), (r'Loops/(Sub_)?Bass', 'bajo', 1, 12), (r'Loops/Vocal', 'voz', 1, 8), (r'Loops/', 'sinte', 1, 22), (r'Stabs/', 'acorde', 1, 14), (r'FX/', 'efecto', 1, 10))
pack('grime', 'gm', 'Trap y grime', 'Grime', (r'(140|138|130).*beats/', B, 1, 14), (r'(140|138|130).*/bass', 'bajo', 1, 12), (r'(140|138|130).*synth', 'sinte', 1, 10), (r'(140|138|130).*keys', 'piano', 1, 4), (r'scratches', 'efecto', 1, 8))
pack('afrobeat', 'af', 'Afro', 'Afrobeat', (r'1(05|10)bpm.*Beat[AB]\d', B, 5, 10), (r'1(05|10)bpm.*(Bongos|Congas|PercMix|Shakers|BellBlocks|Perc|Cong|Shak)', PR, 1, 12), (r'1(05|10)bpm.*Bass', 'bajo', 1, 12), (r'1(05|10)bpm.*Guitar', 'guitarra', 1, 16), (r'1(05|10)bpm.*Rhodes', 'rhodes', 1, 6), (r'1(05|10)bpm.*(Organ|Brass|Horn|Sax|Synth|Clav)', 'metal', 1, 12))
pack('broken-beat', 'bb', 'Afro', 'Broken beat', (r'Loops/K\d+Beat', B, 3, 12), (r'Loops/K', PR, 2, 8), (r'Lines/K\d+Bass', 'bajo', 2, 8), (r'Lines/K\d+Guitar', 'guitarra', 2, 6), (r'Lines/K\d+(Suitcase|EPI|Rhodes)', 'rhodes', 3, 9), (r'Lines/K\d+Organ', 'organo', 2, 2), (r'Lines/K\d+(Marimba|Lead)', 'sinte', 2, 4))
pack('world-percussion-pack', 'wp', 'Percusión', 'Percusión del mundo', (r'(90|100|11\d|12\d).*', PR, 2, 22))
pack('percussion-loops', 'pl', 'Percusión', 'Percusión a mano', (r'(90|120)bpm Loops', PR, 1, 22), (r'(90|120)BPM', PR, 1, 22))
pack('house-percussion', 'hp', 'Percusión', 'Percusión de house', (r'(Back To Basics|Deep Scouse|Best In The West|Konged|Latin|Freshly Sliced|Rainforest|Old School|Majer|Multiplicity|Praying|7-11|Not Another).*solo parts', PR, 5, 50))
pack('ultimate-hihat', 'uh', 'Percusión', 'Charles', (r'(90|12\d|130).*AcoustiHat', T, 1, 9), (r'(90|12\d|130).*ElectroHat', T, 1, 12))
pack('radio-ready-drums', 'rr', 'Percusión', 'Baterías de estudio', (r'/Clean/.*Clean[-_]\d+-\d+', B, 5, 22), (r'/Clean/.*(Cong|Timbal)', PR, 6, 12))
pack('instant-fill', 'if', 'Percusión', 'Rellenos', (r'AcouFill_(95|110|120|128)', 'relleno', 4, 16), (r'SnareRoll_(95|120|128)', 'relleno', 3, 9), (r'KikSnrFillA_(95|120|128)', 'relleno', 2, 6))
pack('retro-drum-machine', 'rd', 'Percusión', 'Cajas de ritmo viejas', (r'Raw|Analog', B, 1, 14))
pack('analogue-drums', 'ad', 'Percusión', 'Cajas analógicas', (r'BRA (Combo|Preset)', B, 1, 12), (r'(Loops|loops)/', B, 1, 10))
pack('female-vocal', 'fv', 'Voces', 'Cantante', (r'house - disco/.* (mid|hard)( h\d)?\.', 'voz', 9, 200), (r'trance/.* (mid)( h\d)?\.', 'voz', 9, 84), (r'mor/.* (mid)( h\d)?\.', 'voz', 9, 84), (r'other/.*', 'voz', 1, 60), (r'operaesque/', 'voz', 1, 12))
pack('vocal-adlib', 'va', 'Voces', 'Improvisaciones', (r'Words/', 'voz', 9, 40), (r'Ad Libs/', 'voz', 1, 60), (r'FX/', 'voz', 2, 12))
pack('mammoth-synth-chords-pack', 'mc', 'Acordes', 'Acordes enormes', (r'Chord Hits/.*(Slinas|QuadMello|GrandEm|DuoArpo|Neos|Synthos)', 'acorde', 1, 40), (r'\d+bpm/', 'acorde', 1, 18))
pack('stab', 'st', 'Acordes', 'Golpes de acorde', (r'(Horn|Orch|Org|Piano|Old Skool|String)', 'acorde', 30, 45), (r'(Guitar|Synth Stab|Vibes)', 'acorde', 12, 36))
pack('soulful-keys', 'sy', 'Acordes', 'Teclas con alma', (r'Chord Hits/', 'acorde', 1, 36))
pack('nu-garage#', 'nc', 'Acordes', 'Pads de garage', (r'Chords/(Minor|Major)', 'acorde', 1, 24))
pack('moog-synth#', 'mx', 'Efectos', 'Efectos Moog', (r'Moog FX', 'efecto', 1, 14))

# Instrumentos de verdad, muestreados nota a nota: (id, nombre, grupo, pack, carpeta, segundos por nota, cada cuántas notas)
I = [
 ('ep1', 'Rhodes de noche', 'Pianos y Rhodes', 'soulful-keys', 'ElPiano01', 6), ('ep2', 'Rhodes con trémolo', 'Pianos y Rhodes', 'soulful-keys', 'ElPiano02', 6), ('ep3', 'Wurlitzer cálido', 'Pianos y Rhodes', 'soulful-keys', 'ElPiano03', 6), ('ep4', 'Rhodes brillante', 'Pianos y Rhodes', 'soulful-keys', 'ElPiano04', 6), ('ep5', 'Rhodes ancho', 'Pianos y Rhodes', 'soulful-keys', 'ElPiano05', 6),
 ('fm1', 'Piano FM 86', 'Pianos y Rhodes', 'soulful-keys', 'FMPiano01', 5), ('fm2', 'Piano FM seco', 'Pianos y Rhodes', 'soulful-keys', 'FMPiano02', 5), ('fm3', 'Piano FM campana', 'Pianos y Rhodes', 'soulful-keys', 'FMPiano03', 5),
 ('sui', 'Rhodes Suitcase', 'Pianos y Rhodes', 'broken-beat', 'Suitcase Piano/Multisample', 5), ('rho', 'Rhodes de broken beat', 'Pianos y Rhodes', 'broken-beat', 'Rhodes/Multisample', 5), ('epi', 'Piano eléctrico', 'Pianos y Rhodes', 'broken-beat', 'Electric Piano/Multisample', 5),
 ('or1', 'Órgano de iglesia pequeña', 'Órganos', 'soulful-keys', 'Organ01', 4), ('or2', 'Órgano con Leslie', 'Órganos', 'soulful-keys', 'Organ02', 4), ('or3', 'Órgano percutido', 'Órganos', 'soulful-keys', 'Organ03', 4), ('or4', 'Órgano sucio', 'Órganos', 'soulful-keys', 'Organ04', 4), ('or5', 'Órgano de broken beat', 'Órganos', 'broken-beat', 'Organ/Multisample', 4),
 ('gu1', 'Guitarra limpia', 'Guitarras y mazas', 'broken-beat', 'Kit01 110bpm/Guitar/Multisample', 4.5), ('gu2', 'Guitarra de jazz', 'Guitarras y mazas', 'broken-beat', 'Kit02 93bpm/Guitar/Multisample', 4.5), ('mar', 'Marimba', 'Guitarras y mazas', 'broken-beat', 'Marimba/Multisample', 2.4),
 ('ba1', 'Bajo eléctrico', 'Bajos', 'broken-beat', 'Kit01 110bpm/Bass/Multisample', 2.4), ('ba2', 'Bajo redondo', 'Bajos', 'broken-beat', 'Kit02 93bpm/Bass/Multisample', 3), ('ba3', 'Bajo con dedos', 'Bajos', 'broken-beat', 'Kit03 108bpm/Bass/Multisample', 3), ('ba4', 'Bajo de púa', 'Bajos', 'broken-beat', 'Kit04 118bpm/Bass/Multisample', 3),
 ('obs', 'Bajo de órgano garage', 'Bajos', 'nu-garage', 'Org_Bass', 1), ('s09', 'SH-09', 'Bajos', 'nu-garage', 'SH09_Bass', 1.6), ('sub', 'Sub de SH-101', 'Bajos', 'nu-garage', '101_Sub', 1), ('mbs', 'Sub MiniBrute', 'Bajos', 'nu-garage', 'MiniBrute_Sub', 1.3), ('gru', 'Bajo gruñón', 'Bajos', 'nu-garage', 'Grunt_Bass', 1), ('che', 'Bajo gomoso', 'Bajos', 'nu-garage', 'Chewy_Chunkk', 1),
 ('mb9', 'Moog de los 90', 'Bajos', '90s-hip-hop', 'Moog_Bass', 1), ('fai', 'Bajo de boom bap', 'Bajos', '90s-hip-hop', 'Old_Faithful_Bass', 1.1), ('sin', 'Bajo sampleado', 'Bajos', '90s-hip-hop', 'Single_Note_Bass', 1.6), ('cra', 'Bajo con crujido', 'Bajos', '90s-hip-hop', 'Crackle_Bass', 1), ('brk', 'Bajo de breaker', 'Bajos', 'hip-hop-essentials', 'Breaker Bass', 2.4), ('cmo', 'Moog clásico', 'Bajos', 'hip-hop-essentials', 'Classic Moog', 1.1),
 ('mo1', 'Moog uno', 'Bajos', 'moog-synth', 'Moog Bass 01', 1), ('mo3', 'Moog tres', 'Bajos', 'moog-synth', 'Moog Bass 03', 2.9), ('mo4', 'Moog cuatro', 'Bajos', 'moog-synth', 'Moog Bass 04', 1), ('tal', 'Bajo Talli', 'Bajos', 'deep-house', 'TalliBass', 3), ('all', 'Bajo Alloy', 'Bajos', 'deep-house', 'AlloyBass', 4), ('bow', 'Bajo Bowla', 'Bajos', 'deep-house', 'BowlaBass', 3), ('tb1', 'Bajo de techno', 'Bajos', 'techno-130bpm', 'Bass Multi J', 3.2), ('tb2', 'Bajo de sótano', 'Bajos', 'techno-125bpm', 'Bass Multi B', 3),
 ('fad', 'Pad Fadapad', 'Sintes', 'deep-house', 'Fadapad', 8), ('clo', 'Cloaker', 'Sintes', 'deep-house', 'Cloaker', 8), ('rus', 'Rush', 'Sintes', 'deep-house', 'RushArp', 3), ('thr', 'Pad Throbb', 'Sintes', 'nu-garage', 'Throbb_Pad', 3.6), ('bli', 'Blip', 'Sintes', 'nu-garage', 'Blip', .5), ('mst', 'Cuerdas Moog', 'Sintes', 'moog-synth', 'Moog String', 4.5), ('mbr', 'Metales Moog', 'Sintes', 'moog-synth', 'Classic Moog Brass', 1.9), ('syn', 'Solista Sync', 'Sintes', 'moog-synth', 'Classic Sync', 3.3), ('rez', 'Solista resonante', 'Sintes', 'moog-synth', 'Rez Lead', 1), ('aci', 'Moog ácido', 'Sintes', 'moog-synth', 'Acid Tinged', 1.5), ('swe', 'Barrido Moog', 'Sintes', 'moog-synth', 'Phat Sweepa', 7), ('ple', 'Punteo Moog', 'Sintes', 'moog-synth', 'Arpeggiate Me', .6), ('mon', 'Mono de los 70', 'Sintes', 'broken-beat', 'Monosynth/Multisample', 3.5),
]
# Baterías: (id, nombre, pack, carpeta o expresión)
D = [
 ('808', 'TR-808', '808', r'Hits/'), ('909', 'TR-909', 'essential-drumkit', r'TR 909 Kit'), ('tr8', 'TR-8', 'essential-drumkit', r'Tr-8 Kit'), ('jmx', 'Jomox XBase', 'jacking-house', r'Jomox_Xbase09'), ('jak', "Jackin' house", 'jacking-house', r'Jack_house'), ('rho', 'Retro house', 'retro-house', r'Drum Hits'), ('nga', 'Nu garage', 'nu-garage', r'Drum_hits'), ('bal', 'Balearic', 'nu-balearic', r'DrumHits'),
 ('dha', 'Deep house A', 'deep-house', r'Kit A Hits'), ('dhb', 'Deep house B', 'deep-house', r'Kit B Hits'), ('dhc', 'Deep house C', 'deep-house', r'Kit C Hits'), ('main', 'Sala grande', 'essential-drumkit', r'Main Room Kit'), ('tec', 'Techno', 'essential-drumkit', r'/Techno Kit'), ('wha', 'Nave industrial', 'warehouse-techno', r'Drum Hits/.*[A-Za-z]A-0[1-5]'),
 ('h90', 'Hip hop 90', '90s-hip-hop', r'90s Hip Hop/Drum_Hits'), ('ess', 'Hip hop esencial', 'hip-hop-essentials', r'(Kcks|Snares|Hats|Claps|Cymbals|Percussion)/'), ('odx', 'Oberheim DX', 'hip-hop-essentials', r'Oberheim DX'), ('dmx', 'DMX', 'essential-drumkit', r'DMX Kit'), ('dus', 'Break con polvo', 'essential-drumkit', r'Dusty Break'), ('vin', 'Vinilo', 'vinyl-style', r'DrumHits'), ('s90', 'Akai S900', 'lo-fir', r'Drum Hits/S900'), ('sk1', 'Casio SK-1', 'lo-fir', r'Drum Hits/SK1'), ('bit', '12 bits', 'lo-fir', r'Drum Hits/\d+ Bit'), ('urb', 'Urbano', 'essential-drumkit', r'Urban Kit'), ('trp', 'Trap', 'trap', r'Drum_Hits'),
 ('dig', 'Digital 80', 'essential-drumkit', r'80s Digital'), ('ver', 'Vermona DRM1', 'essential-drumkit', r'Vermona'), ('box', 'Caja de ritmos vintage', 'essential-drumkit', r'Vintage Drumbox'), ('mod', 'Modular', 'essential-drumkit', r'Modular Kit'), ('moo', 'Moog', 'moog-synth', r'Perc Hits'), ('jen', 'Jen SX1000', 'jensx1000', r'Drums/'), ('rav', 'Rave', 'rave', r'DrumHits'), ('dnb', 'Drum & bass', 'essential-drumkit', r'Drum & Bass|Drum _ Bass'),
 ('jaz', 'Batería de jazz', 'jazz-groove', r'Drum_Hits'), ('sou', 'Batería de soul', 'loved-up', r'Kit A.*Hits'), ('so2', 'Batería de soul seca', 'loved-up', r'Kit C.*Hits'), ('rra', 'Estudio A', 'radio-ready-drums', r'Kit A/Clean'), ('rrb', 'Estudio B', 'radio-ready-drums', r'Kit B/Clean'), ('rrd', 'Estudio D', 'radio-ready-drums', r'Kit D/Clean'), ('man', 'Manos', 'essential-drumkit', r'Hand Drums'), ('sha', 'Sacudidos', 'essential-drumkit', r'Shaken Perc'), ('cha', 'Pop de lista', 'essential-drumkit', r'Chart Kit'),
]

NOTA = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def pc(s): return ('C D EF G A B'.index(s[0].upper()) + (1 if '#' in s else -1 if 'b' in s[1:] else 0)) % 12
def lee(f):
    import soundfile as sf
    x, sr = sf.read(f, dtype='float32', always_2d=True)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    x = x[:, :2]
    if sr != SR:
        from scipy.signal import resample_poly
        x = resample_poly(x, SR, sr, axis=0).astype('float32')
    return x - x.mean(0)
def db(v): return 20 * np.log10(max(1e-9, float(v)))
def rms(x): return float(np.sqrt((x ** 2).mean())) if len(x) else 0
def croma(x):  # cuánto suena cada nota, de 0 a 9
    m = x.mean(1); n = 8192; h = 4096
    if len(m) < n: m = np.pad(m, (0, n - len(m)))
    fr = np.stack([m[i:i + n] for i in range(0, len(m) - n + 1, h)]) * np.hanning(n); S = np.abs(np.fft.rfft(fr))
    f = np.fft.rfftfreq(n, 1 / SR); ok = (f > 60) & (f < 2200); p = np.round(12 * np.log2(f[ok] / 440) + 69).astype(int) % 12
    S = S[:, ok]; pk = np.zeros_like(S); pk[:, 1:-1] = np.where((S[:, 1:-1] > S[:, :-2]) & (S[:, 1:-1] > S[:, 2:]), S[:, 1:-1], 0)
    c = np.zeros(12); np.add.at(c, p, np.sqrt(pk).sum(0)); return ''.join(str(int(round(9 * v))) for v in c / (c.max() + 1e-9))
def compas(x, bpm):  # deja el bucle en compases justos; la cola se suma al principio, como si ya hubiera dado una vuelta
    be = len(x) / SR * bpm / 60; r = round(be / 4) * 4
    if abs(be - r) < .07 and r in (4, 8, 16, 32): p = r
    else:
        p = max([q for q in (4, 8, 16, 32) if q <= be + .3] or [4]); c = int(p * 60 / bpm * SR)
        if be - p > 1 and db(rms(x[c:])) > db(rms(x[:c])) - 5: p = max(1, round(be / 4)) * 4
    n = int(round(p * 60 / bpm * SR)); y = np.zeros((n, 2), 'float32'); y[:min(n, len(x))] = x[:n]; t = x[n:n * 2]
    if len(t): t = t.copy(); k = min(len(t), 400); t[-k:] *= np.linspace(1, 0, k)[:, None]; y[:len(t)] += t
    elif len(x) < n: k = min(len(x), 300); y[len(x) - k:len(x)] *= np.linspace(1, 0, k)[:, None]
    return y, p
def golpe(x, tope, antes=.0008, cola=-58):
    m = np.abs(x).max(1); pk = m.max()
    if pk < 1e-3: return None
    i = max(0, int(np.argmax(m > pk * .02)) - int(antes * SR)); w = 441; q = np.array([m[j:j + w].max() for j in range(0, len(m), w)]); k = np.nonzero(q > pk * 10 ** (cola / 20))[0]
    j = min(len(x), (k[-1] + 1) * w if len(k) else len(x), i + int(tope * SR)); y = x[i:j].copy(); f = min(len(y) // 3, 2200 if j - i >= tope * SR - 2 else 260); y[-f:] *= np.linspace(1, 0, f)[:, None] ** 2; return y
OCT = {'or2': 12, 'or3': 12, 'or4': 12, 'fm3': 12}  # órganos y FM con subarmónico: mandan las teclas
def octava(m, n):  # en qué octava suena de verdad una nota de la que ya se sabe el nombre: el primer parcial con cuerpo
    a = m[int(.05 * SR):int(.05 * SR) + 32768]; a = a * np.hanning(len(a)); S = np.abs(np.fft.rfft(a, 1 << 17)); fr = SR / (1 << 17)
    def pico(f): lo, hi = int(f * .972 / fr), int(f * 1.029 / fr) + 1; j = lo + int(np.argmax(S[lo:hi])); return S[j], 12 * np.log2(j * fr / f)
    V = [(o, *pico(440 * 2 ** ((n + o - 69) / 12))) for o in (-12, 0, 12, 24)]; mx = max(v[1] for v in V)
    return next((v[0], v[2]) for v in V if v[1] > mx * .16)
def armonia(y, beats):  # cada dos tiempos: cuánto suena cada nota (12 cifras) y cuál manda en el grave (A = do)
    m = y.mean(1); n = max(1, int(round(beats / 2))); L = len(m) // n; o = ''
    for i in range(n):
        s = m[i * L:(i + 1) * L]; N = 32768; w = np.zeros(N); s = s[:N]; w[:len(s)] = s * np.hanning(len(s)); A = np.abs(np.fft.rfft(w)); f = np.arange(len(A)) * 44100 / N; k = (f > 60) & (f < 2200); c = np.zeros(12); b = np.zeros(12)
        pk = np.where((A[1:-1] > A[:-2]) & (A[1:-1] >= A[2:]))[0] + 1; pk = pk[k[pk]]; pk = pk[A[pk] > A[k].max() * .02]
        for j in pk:
            p = 69 + 12 * np.log2(f[j] / 440); q = int(round(p)); e = A[j] * max(0, 1 - 2 * abs(p - q)); c[q % 12] += e ** .6
            if f[j] < 330: b[q % 12] += e * (1.6 if f[j] < 170 else 1)
        o += ''.join(str(int(round(9 * v))) for v in c / (c.max() + 1e-9)) + (chr(65 + int(b.argmax())) if b.max() > 0 else '-')
    return o
def ritmo(y, beats):  # dónde golpea dentro del compás: 16 cifras el grave, 16 el resto, y cuánto se retrasan las semicorcheas a contrapié (centésimas)
    from scipy.signal import butter, sosfilt
    m = y.mean(1); sp = len(m) / beats / 4; H = 220; o = []
    for fr, ty in ((110, 'lowpass'), (400, 'highpass')):
        z = sosfilt(butter(3, fr, ty, fs=44100, output='sos'), m); e = np.sqrt(np.convolve(z ** 2, np.ones(H * 3) / H / 3, 'same')[::H]); d = np.maximum(0, np.log(e[1:] + e.max() * .03) - np.log(e[:-1] + e.max() * .03)); o.append(np.convolve(d, np.ones(3), 'same'))
    r = []; sw = []
    for q, d in enumerate(o):
        a = np.zeros(16); n = np.zeros(16)
        for i in range(int(round(beats * 4))):
            c = i * sp / H; w = d[max(0, int(c - 3)):int(c + sp / H * .62)]; v = w.max() if len(w) else 0; a[i % 16] += v; n[i % 16] += 1
            if q and i % 2 and v > .5 * d.max(): sw.append((int(w.argmax()) + max(0, int(c - 3)) + 1 - c) * H / sp)
        a /= np.maximum(1, n); r.append(''.join(str(int(round(9 * v))) for v in a / (a.max() + 1e-9)))
    return ''.join(r) + ('%d' % round(100 * float(np.median(sw))) if len(sw) > 3 else '')
ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
def onda(y, n=72):  # la forma en miniatura, para verla antes de cargarla
    m = np.abs(y).max(1); e = np.linspace(0, len(m), n + 1).astype(int); v = np.array([m[a:max(b, a + 1)].max() for a, b in zip(e, e[1:])]); return ''.join(ABC[int(round(63 * min(1, q) ** .7))] for q in v / (v.max() + 1e-9))
def nombre(f):
    n = re.sub(r'\.(wav|WAV|aif+)$', '', os.path.basename(f)); n = re.sub(r'\.WAV$', '', n); n = re.sub(r'\(?\d{2,3} ?BPM\)?', '', n, flags=re.I); n = re.sub(r'^[A-Z][A-Za-z]{1,2}_|^[A-Z]{2,3}[ _]', '', n); n = re.sub(r'\[(Neut|Comp|Tape|Room)\]', '', n)
    n = re.sub(r'(?<!\d)(6[5-9]|[7-9]\d|1[0-7]\d)(?=[A-G_ -]|$)', ' ', n); n = re.sub(r'(?<=[a-z])(?=[A-Z])', ' ', n); return re.sub(r'\s+', ' ', re.sub(r'[_\-.]+', ' ', n)).strip()[:40] or os.path.basename(f)[:30]

# packs donde el mismo loop viene repetido a varios tempos: se queda el más cercano a este
TEMPO = {'deep-house': 124, 'vintage-house-techno': 125, 'french-house-chillout': 128, 'dusty-funk': 110, 'sampled-funk-soul': 95, 'hiphop': 92, 'funk-keys': 105, 'jazz-keyboard': 110, 'radio-ready-drums': 100, 'ultimate-hihat': 128, '303-style-acid': 128, 'soul-funk': 110, 'jazz-club': 110, 'world-percussion-pack': 120, 'afrobeat': 110, 'instant-fill': 120, 'italodisco': 120, 'mammoth-synth-chords-pack': 124}
CUPO = defaultdict(lambda: .6, {'90s-hip-hop': 1, 'hiphop': 1, 'loved-up': .9, 'house': .85, 'nu-garage': .75, 'retro-house': .8, 'swung-and-skippy': .9, 'vocal-adlib': .8, 'female-vocal': .55, 'house-percussion': .4, 'stab': .9, 'uk-garage': .9, 'vince-watson': 1})
def papel_de(n, r):  # el nombre del archivo manda sobre la carpeta
    if r not in ('sinte', 'guitarra', 'bajo', 'piano', 'acorde') : return r
    for rx, p in ((r'\bbass|baz+ bass|fretless|\bsub\b', 'bajo'), (r'\bstab|chord hit', r), (r'guitar|strat|tele\b', 'guitarra'), (r'(?<![a-z])e ?piano|el piano|elec pi|\bepi|rhod|wurl', 'rhodes'), (r'piano', 'piano'), (r'organ|\borg\b', 'organo'), (r'\bpad|choir', 'pad'), (r'string', 'cuerdas')):
        if re.search(rx, n, re.I): return p if r != 'acorde' else r
    return r

def elige(k, cat, usados):
    k0 = k.rstrip('#'); cod, gen, nom, R = P[k]; L = sorted(json.load(open(f'{cat}/{k0}.json')), key=lambda x: x['f']); out = []
    if k0 == 'house-percussion':
        for x in L: x['bpm'] = 127 if abs(x['d'] - 7.559) < .02 else None; x['beats'] = 16 if x['bpm'] else 0
    if k0 == 'vince-watson':
        for x in L:
            q = re.search(r'(\d{3}) ?bpm', x['f'], re.I); b = int(q[1]) if q else 125; be = x['d'] * b / 60
            if re.search(r'atterns|oops|hooks|chords|textures', x['f']) and be > 3.4: x['bpm'] = b; x['beats'] = be
    if k0 in TEMPO:  # mismo loop, varios tempos
        G = {}
        for x in L:
            q = re.sub(r'(?<!\d)(6[5-9]|[7-9]\d|1[0-7]\d)(?= ?bpm|[A-G]?[_\-. \]P])', '', x['f'], flags=re.I) if x['bpm'] else x['f']
            if q not in G or abs((x['bpm'] or 0) - TEMPO[k0]) < abs((G[q]['bpm'] or 0) - TEMPO[k0]): G[q] = x
        L = sorted(G.values(), key=lambda x: x['f'])
    for rx, papel, n, tope in R:
        tope = int(np.ceil(tope * CUPO[k0]))
        G = OrderedDict()
        for x in L:
            r = x['f'].split(k0 + '/', 1)[1]
            if papel in ('bateria', 'tops', 'bombo', 'bajo') and not (x['bpm'] and x['beats'] > 3.4): continue
            if x['f'] in usados or not re.search(rx, r) or re.search(r'FullMix|_FX_|/Alt Sound|\bfx[AB]?[-_\d]|fx[ABC]-', r, re.I if 'FullM' in r else 0): continue
            G.setdefault(re.sub(r'\d+(?=\D*$)', '#', r, count=1), []).append(x)
        if len(G) == 1 or n >= 9: c = [x for v in G.values() for x in v]; q = tope
        else: c = [x for v in G.values() for x in ([v[int(i * len(v) / n)] for i in range(n)] if len(v) > n else v)]; q = tope
        if len(c) > q: c = [c[int(i * len(c) / q)] for i in range(q)]
        for x in c: usados.add(x['f']); out.append((x, papel))
    return out

def hecho(a):  # un sonido listo para empaquetar
    (x, papel), k = a; papel = papel_de(nombre(x['f']), papel); y = lee(x['f']); b = x['bpm']; be = 0
    if b and x['beats'] >= 3.4 and papel not in ('voz' if k.startswith(('female', 'vocal')) else '-', 'acorde' if 'Chord' in x['f'] else '-'):
        y, be = compas(y, b)
    else:
        b = None; y = golpe(y, 9 if papel in ('voz', 'textura', 'efecto') else 6)
        if y is None: return None
    if papel in ('bateria', 'tops', 'bombo', 'caja', 'perc', 'relleno', 'efecto', 'textura', 'beatbox'): cr = ''
    else: cr = croma(y)
    pk = np.abs(y).max(); 
    if pk > .94: y = y * (.94 / pk)
    q = re.search(r'(?<=[\d_\-\] ])([A-G](?:#|b)?)(m|min)?(?:\d*)(?=[-_ .(]|$)', os.path.basename(x['f'])[:-4] + ' '); q = q or re.search(r'Chord[-_ ]([A-G](?:#|b)?)|[_ \]]([A-G](?:#|b)?)(?=maj|min|dom|sus|[79m])', os.path.basename(x['f'])[:-4]); r = pc(q[1] or q[2] if len(q.groups()) == 2 and not q.re.pattern.startswith('(?<=') else q[1]) if q and cr else -1
    q = re.search(r'Kit ?([A-Z])\b|Beat_?0(\d)\(|K0?(\d)(?=\D)|LK 0(\d)|(?:Beat|Bass|Pad|Arp|Lead|Clav|EPiano|Organ|Guitar|Mono|Piano|Perc)([A-H])[\d_]', x['f'].split('/', 2)[2]); lote = next((g for g in q.groups() if g), '') if q else ''
    m = (y[:, 0] - y[:, 1]); mono = db(rms(m / 2)) < db(rms(y)) - 34; on = y[np.abs(y).max(1) > .02]
    return dict(n=nombre(x['f']), w=onda(y), h='' if not b else armonia(y, be) if cr else ritmo(y, be), r=papel, bpm=b or 0, b=be, root=r, cr=cr, lu=round(db(rms(on if len(on) > 2000 else y)), 1), k=lote, y=y.mean(1, keepdims=True).astype('float32') if mono else y, src=x['f'])

def empaqueta(cosas, sal, pre, tope=1.6e6, wav=False, q=None):  # varios sonidos por archivo, con un clic de referencia delante para cuadrar la muestra exacta
    F = []; 
    for ch in (1, 2):
        G = [c for c in cosas if c['y'].shape[1] == ch]; i = 0; bps = SR * 2 * ch if wav else 11500 * ch
        while i < len(G):
            t = np.zeros((int(.25 * SR), ch), 'float32'); t[int(.05 * SR)] = .9; part = [t]; pos = len(t); s = pos
            while i < len(G) and (pos == s or pos / SR * bps < tope):
                c = G[i]; y = c['y']; p = 1323
                a, z = (y[-p:], y[:p]) if c.get('b') else (np.zeros((p, ch), 'float32'),) * 2
                c['at'] = (pos + p - int(.05 * SR)) / SR; c['d'] = len(y) / SR; c['f'] = len(F); part += [a, y, z]; pos += len(y) + 2 * p; i += 1
            f = f'{pre}{len(F) + 1}{"m" if ch == 1 else ""}.{"flac" if wav else "mp3"}'; F.append(f); raw = (np.clip(np.concatenate(part), -1, 1) * 32767).round().astype('<i2').tobytes()
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', str(ch), '-i', '-', *(['-c:a', 'flac', '-compression_level', '12'] if wav else ['-c:a', 'libmp3lame', '-q:a', q or ('1' if ch == 1 else '2'), '-compression_level', '1']), f'{sal}/{f}'], input=raw, check=True)
    return F

def haz_pack(a):
    k, cat, sal = a; us = set(); 
    if k.endswith('#'): pass
    L = [h for h in map(hecho, [(x, k) for x in elige(k, cat, us)]) if h]
    for c in L:  # un bajo sin graves no es un bajo, y una batería sin bombo son platos
        if c['b'] and c['r'] in ('bajo', 'bateria'):
            y = c['y'].mean(1); S = np.abs(np.fft.rfft(y)) ** 2; q = np.fft.rfftfreq(len(y), 1 / SR); g = S[q < (180 if c['r'] == 'bajo' else 130)].sum() / (S.sum() + 1e-12)
            if g < (.3 if c['r'] == 'bajo' else .07): print('cambia de sitio', c['r'], round(float(g), 3), k, c['n']); c['r'] = 'sinte' if c['r'] == 'bajo' else 'tops'
    L.sort(key=lambda c: (c['k'], c['bpm'], c['r'])); F = empaqueta(L, sal, P[k][0] + '-'); ids = defaultdict(int); out = []
    for c in sorted(L, key=lambda c: (c['r'], c['k'], c['bpm'], c['n'])):
        ids[c['r']] += 1; out.append([f"{P[k][0]}.{c['r'][:4]}{ids[c['r']]}", c['n'], c['r'], c['bpm'], c['b'], c['root'], c['cr'], c['lu'], F[c['f']], round(c['at'], 5), round(c['d'], 5), c['k'], c['w'], c['h'], c['src'].split('/', 1)[1]])
    return k, out

PAD = [('Bombo', r'(?<![a-z])kick|kik|(?<![a-z])bd\b|_bd|bdrum', 3), ('Caja', r'snare|snr|(?<![a-z])sd\b|_sd-', 3), ('Palmas', r'clap|clp|_cp|snap', 2), ('Aro', r'rim|side|stick|_rs|block', 1), ('Charles', r'cl(osed)? ?_?hat|closed|_ch-|(?<!open)(?<!op)hat|pdl', 3), ('Abierto', r'open|ophat|ohat|_oh-', 1), ('Plato', r'cym|crash|ride|_cy-|splash', 2), ('Tom', r'tom|_[lmh]t-', 2), ('Mano', r'conga|bongo|_[lmh]c-|djemb|timbal|agogo|tabla', 2), ('Metal', r'cowb|_cb|clave|_cl-|triang|bell|tamb', 2), ('Sacudir', r'shak|marac|_ma-|cabas', 1), ('Perc', r'perc|fx|misc|zap|blip', 3)]
def haz_bateria(a):
    (id, nom, k, rx), cat, sal = a; L = [x for x in json.load(open(f'{cat}/{k}.json')) if re.search(rx, x['f'].split(k + '/', 1)[1])]; C = []; us = set()
    for n, r, q in PAD:
        g = [x for x in sorted(L, key=lambda x: x['f']) if x['f'] not in us and re.search(r, os.path.basename(x['f']), re.I)]
        if n == 'Charles': g = [x for x in g if not re.search(r'open|ophat|ohat|_oh-', x['f'].split('/')[-1], re.I)]
        for i, x in enumerate([g[int(j * len(g) / q)] for j in range(q)] if len(g) > q else g):
            us.add(x['f']); y = golpe(lee(x['f']), 2.2 if n == 'Plato' else 1.3 if n in ('Abierto', 'Bombo') else .9)
            if y is None: continue
            y = y * (.92 / np.abs(y).max()); mono = n not in ('Palmas', 'Plato', 'Abierto') or db(rms((y[:, 0] - y[:, 1]) / 2)) < db(rms(y)) - 20
            C.append(dict(n=n + (f' {i + 1}' if min(len(g), q) > 1 else ''), p=n, y=y.mean(1, keepdims=True) if mono else y))
    if id in ('man', 'sha'):
        C = []; g = sorted(L, key=lambda x: x['f'])
        for x in g[:16]:
            y = golpe(lee(x['f']), 1.2); C.append(dict(n=re.sub(r'^(Hand|Shaken) +', '', nombre(x['f'])), p='Mano' if id == 'man' else 'Sacudir', y=(y * (.92 / np.abs(y).max())).mean(1, keepdims=True)))
    F = empaqueta(C, sal, f'b-{id}-', 9e6, True); return [id, nom, [[c['n'], c['p'], F[c['f']], round(c['at'], 5), round(c['d'], 5)] for c in C]]
def haz_instrumento(a):
    (id, nom, gr, k, d, seg), cat, sal = a; Z = []
    for x in json.load(open(f'{cat}/{k}.json')):
        q = re.match(r'^.*?[ _\-\[]*([A-G](?:#|b)?)[ _]?(\d)(?:[ _\-]*0?(\d))?\]?$', os.path.basename(x['f']).rsplit('.', 1)[0])
        if d in os.path.dirname(x['f']) and q: Z.append((pc(q[1]) + 12 * int(q[2]) + 12, x['f']))
    Z = sorted({n: f for n, f in sorted(Z, reverse=True)}.items()); S = []; las = -9
    for n, f in Z:
        if n - las >= 3: S.append((n, f)); las = n
    C = []; de = []
    for n, f in S:
        y = golpe(lee(f), seg, .002, -66); 
        if y is None: continue
        de.append(octava(y.mean(1), n)); mono = gr == 'Bajos' or db(rms((y[:, 0] - y[:, 1]) / 2)) < db(rms(y)) - 26; C.append(dict(n=n, y=y.mean(1, keepdims=True) if mono else y))
    o = OCT.get(id, int(np.median([d[0] for d in de]))); fino = float(np.median([d[1] for d in de])); pk = max(np.abs(c['y']).max() for c in C)
    for c in C: c['y'] = c['y'] * (.9 / pk)
    F = empaqueta(C, sal, f'i-{id}-', 3e6); return [id, nom, gr, round(db(np.median([rms(c['y'][:SR]) for c in C])), 1), [[round(c['n'] + o + fino, 2), F[c['f']], round(c['at'], 5), round(c['d'], 5)] for c in C]], [o, round(fino, 2), ''.join(str(d[0] // 12) for d in de)]

def monta(cat, sal, solo=None):
    os.makedirs(sal, exist_ok=True); J = []
    with Pool(4) as p:
        L = dict(p.imap_unordered(haz_pack, [(k, cat, sal) for k in P if not solo or k in solo]))
        ins = p.map(haz_instrumento, [(i, cat, sal) for i in I], 1) if not solo or 'inst' in solo else []; bat = p.map(haz_bateria, [(d, cat, sal) for d in D], 1) if not solo or 'bat' in solo else []
    for i, o in ins:
        print('afinación', i[0], *o)
    B = {'packs': [[P[k][0], P[k][2], P[k][1]] for k in P if k in L], 'L': [x[:14] for k in P if k in L for x in L[k]], 'I': [i for i, _ in ins], 'D': bat}
    open(f'{sal}/banco.js', 'w').write('/* Generado por tools/banco.py. Sonidos: SampleRadar, de MusicRadar */\nwindow.Y = window.Y || {};\nY.BANCO = ' + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\n')
    json.dump({k: v for k, v in L.items()}, open(f'{sal}/../origen.json', 'w'))
    T = sum(os.path.getsize(f'{sal}/{f}') for f in os.listdir(sal)); print(len(B['L']), 'sonidos', len(ins), 'instrumentos', len(bat), 'baterías', len(os.listdir(sal)), 'archivos', round(T / 2 ** 20, 1), 'MiB')

if __name__ == '__main__':
    os.chdir(sys.argv[1]); monta('cat', sys.argv[2], sys.argv[3].split(',') if len(sys.argv) > 3 else None)
