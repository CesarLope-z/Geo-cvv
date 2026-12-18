# Vectoria

Laboratorio 3D de geometría analítica construido con Vite, React, TypeScript, React Three Fiber, Drei, math.js, Zustand y Tailwind CSS.

## Abrir en VS Code

En VS Code, elige **Archivo → Abrir carpeta** y selecciona `CVV`, la carpeta que contiene `package.json`. Abre una terminal integrada en esa carpeta. Usa Node.js 22.12 o posterior y npm.

```bash
npm install
npm run dev
```

Abre la dirección que imprime Vite (normalmente `http://localhost:5173`). Ejecuta `npm install` al configurar el proyecto o cuando cambien sus dependencias. Detén el servidor con `Ctrl+C`.

## Cómo está organizado el código

| Archivo o carpeta | Qué encontrarás |
| --- | --- |
| `src/main.tsx` y `src/App.tsx` | Punto de entrada de React y distribución de la escena, los accesos y la lista. |
| `src/components/ui/ObjectCreation.tsx` | Los tres accesos configurables y qué formulario abre cada uno. |
| `src/components/ui/ObjectFormDialog.tsx` y `objectFormOptions.ts` | Campos y ejemplos de rectas, planos y esferas. |
| `src/components/ui/ExerciseDialog.tsx` | Formularios de ecuaciones libres, cuádricas, cúbicas y puntos. |
| `src/store/useGraphStore.ts` | Estado de Zustand. Guarda objetos, marcadores, ajustes y accesos en `localStorage`. |
| `src/types/graph.ts` | Tipos de TypeScript para objetos, formularios y coordenadas. |
| `src/math/geometry/objectForms.ts` | Convierte los campos de las formas clásicas en datos geométricos, como centro, normal o vector director. |
| `src/math/parsers/surface.ts` | Analiza la ecuación y construye una función escalar con operadores y símbolos permitidos. |
| `src/math/geometry/implicitSurface.ts` | Muestrea esa función en un cubo y aproxima su superficie con triángulos. |
| `src/components/scene/` y `src/components/objects/` | Cámara, ejes, marcadores y representación en Three.js. |
| `src/styles.css` y `src/components/ui/objectForms.css` | Estilos de la interfaz y las ventanas. |

Al pulsar **Graficar**, el formulario valida los datos y guarda el objeto en Zustand. `GraphScene` lee esa lista y elige el componente 3D que corresponde a cada tipo.

El estado local usa la clave `vectoria-scene-v1`. Los datos se conservan al recargar en el mismo navegador y dirección. `localhost` y `127.0.0.1` son direcciones distintas para el almacenamiento del navegador.

## Verificación

```bash
npm test
npm run build
```

La escena, los formularios de cada objeto y los marcadores se guardan en `localStorage`.

## Crear objetos

Los tres accesos están centrados bajo la escena. El lápiz de **Nuevos objetos** permite cambiar sus posiciones o sustituirlos. El lápiz de cada fila de la lista derecha modifica el objeto graficado.

Pulsa **Recta**, **Plano** o **Esfera**, elige la forma e introduce sus valores. **Usar ejemplo** rellena el formulario.

- **Recta:** paramétrica o vectorial, canónica o simétrica, por dos puntos o por intersección de planos. Por ejemplo, con los planos `x − 1 = 0` e `y − 2 = 0` se obtiene la recta `(1, 2, t)`.
- **Plano:** general, punto y normal, paramétrica o por tres puntos. Para `2x + 3y − z = 6`, escribe `2, 3, −1, −6` en la forma general `Ax + By + Cz + D = 0`.
- **Esfera:** canónica con centro y radio, o general. El centro `(2, −1, 3)` y el radio `3` equivalen a los coeficientes `−4, 2, −6, 5` de la forma general.

### Ecuaciones y puntos

- **Ecuación libre → Cartesiano.** Ejemplo: `z = sin(x) * cos(y)`. Usa `x`, `y` y `z` y una sola igualdad.
- **Ecuación libre → Cilíndrico.** `r = 2` dibuja un cilindro. Usa `r`, `theta` o `θ`, y `z`. El ángulo se mide en radianes desde el eje X positivo y se evalúa entre 0 y 2π.
- **Más formas → Cuádrica.** Ejemplo: `x^2 + y^2 - z^2 = 1`.
- **Más formas → Cúbica.** Ejemplo: `z = x^3 - 3*x*y^2`.
- **Más formas → Punto.** Introduce las coordenadas `x`, `y` y `z` en campos separados.

En ecuaciones libres puedes usar paréntesis, potencias y funciones como `sqrt`, `sin`, `cos`, `tan`, `abs`, `exp` y `log`. Usa punto para los decimales. El rango ±5 dibuja dentro del cubo de −5 a 5 en cada eje. El trazado aproxima superficies donde la expresión cambia de signo, por lo que los detalles más pequeños que la malla o los conjuntos aislados pueden requerir ajustar el rango o usar **Punto**.

## Interacciones

- Arrastra, desplaza y acerca con los controles orbitales.
- Haz clic en un objeto para seleccionarlo y vuelve a hacer clic para colocar un marcador.
- Haz doble clic para centrar la cámara.
- Usa `Escape`, clic derecho o clic en el vacío para limpiar la selección.
