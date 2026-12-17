# Asteroids

Clon del clásico arcade **Asteroids** implementado en canvas HTML5 puro, sin dependencias ni bundler.

## Descripción

Nave espacial en un campo de asteroides con envolvimiento de bordes (el espacio es toroidal). Destruye asteroides para sumar puntos: los grandes se parten en medianos, los medianos en pequeños. Al destruir asteroides pueden aparecer power-ups (velocidad, triple disparo o escudo).

## Tecnologías

- **HTML5 Canvas** — renderizado 2D
- **JavaScript (ES6+)** — lógica del juego en un solo archivo `game.js`
- Sin frameworks, sin bundler, sin dependencias

## Cómo correr

Abre `index.html` directamente en el navegador (doble clic), o usa un servidor local:

```bash
npx serve .
```

Luego visita `http://localhost:3000`.

## Controles

| Tecla     | Acción      |
| --------- | ----------- |
| `←` `→`   | Rotar nave  |
| `↑`       | Propulsar   |
| `Espacio` | Disparar    |
| `C`       | Cambiar skin de la nave |

## Puntuación

| Asteroide | Puntos |
| --------- | ------ |
| Grande    | 20     |
| Mediano   | 50     |
| Pequeño   | 100    |

## Características

- 3 vidas con invencibilidad temporal al reaparecer (parpadeo)
- Asteroides se parten en fragmentos más pequeños al ser destruidos
- Partículas de explosión al destruir asteroides
- Power-up **Velocidad** (`V`): al recogerlo duplica el empuje de la nave durante 5 segundos (aparece aleatoriamente al destruir asteroides)
- Skins de nave seleccionables (tecla `C`): cambia la apariencia (color/silueta) de la nave y de los iconos de vida
- Nave **Morada**: skin morada de doble tamaño; al usarla otorga el doble de puntos
- Power-up **Triple disparo** (`T`): al recogerlo dispara 3 balas en abanico durante 5 segundos (aparece aleatoriamente al destruir asteroides)
- Power-up **Escudo** (`E`): al recogerlo protege a la nave de una colisión con asteroide durante 8 segundos; al impactar, el escudo se consume y el asteroide se destruye
