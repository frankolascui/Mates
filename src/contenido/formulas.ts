// El formulario: todo lo que conviene tener a mano, por temas.
const R = String.raw
export type Formula = { nombre: string; tex: string; nota?: string }
export type GrupoFormulas = { titulo: string; /** Lección donde se explica */ leccion: string; formulas: Formula[] }

export const FORMULARIO: GrupoFormulas[] = [
  {
    titulo: 'Potencias',
    leccion: 'potencias',
    formulas: [
      { nombre: 'Producto y cociente con la misma base', tex: R`a^m\cdot a^n = a^{m+n} \qquad \frac{a^m}{a^n} = a^{m-n}` },
      { nombre: 'Potencia de una potencia', tex: R`(a^m)^n = a^{m\cdot n}` },
      { nombre: 'Mismo exponente', tex: R`(a\cdot b)^n = a^n\cdot b^n \qquad \left(\frac{a}{b}\right)^n = \frac{a^n}{b^n}` },
      { nombre: 'Exponente cero y negativo', tex: R`a^0 = 1 \qquad a^{-n} = \frac{1}{a^n}`, nota: 'Con $a$ distinto de 0.' },
    ],
  },
  {
    titulo: 'Raíces',
    leccion: 'radicales',
    formulas: [
      { nombre: 'Raíz como potencia', tex: R`\sqrt[n]{a^m} = a^{\frac{m}{n}}` },
      { nombre: 'Producto y cociente', tex: R`\sqrt{a}\cdot\sqrt{b} = \sqrt{a\cdot b} \qquad \frac{\sqrt{a}}{\sqrt{b}} = \sqrt{\frac{a}{b}}`, nota: 'No hay fórmula para la suma: $\\sqrt{a + b}$ no es $\\sqrt{a} + \\sqrt{b}$.' },
      { nombre: 'Racionalizar', tex: R`\frac{a}{\sqrt{b}} = \frac{a\sqrt{b}}{b} \qquad \frac{a}{\sqrt{b} - \sqrt{c}} = \frac{a(\sqrt{b} + \sqrt{c})}{b - c}` },
    ],
  },
  {
    titulo: 'Polinomios',
    leccion: 'polinomios',
    formulas: [
      { nombre: 'Cuadrado de una suma', tex: R`(a + b)^2 = a^2 + 2ab + b^2` },
      { nombre: 'Cuadrado de una resta', tex: R`(a - b)^2 = a^2 - 2ab + b^2` },
      { nombre: 'Suma por diferencia', tex: R`(a + b)(a - b) = a^2 - b^2` },
      { nombre: 'Teorema del resto', tex: R`\text{Resto de } P(x) : (x - a) = P(a)`, nota: 'Si $P(a) = 0$, $a$ es raíz y $(x - a)$ es un factor.' },
    ],
  },
  {
    titulo: 'Ecuaciones de segundo grado',
    leccion: 'ecuaciones2',
    formulas: [
      { nombre: 'Fórmula general', tex: R`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}` },
      { nombre: 'Discriminante', tex: R`\Delta = b^2 - 4ac`, nota: 'Positivo: 2 soluciones. Cero: 1 doble. Negativo: ninguna real.' },
      { nombre: 'Suma y producto de las soluciones', tex: R`x_1 + x_2 = -\frac{b}{a} \qquad x_1\cdot x_2 = \frac{c}{a}` },
      { nombre: 'Factorizar', tex: R`ax^2 + bx + c = a(x - x_1)(x - x_2)` },
    ],
  },
  {
    titulo: 'Logaritmos',
    leccion: 'logaritmos',
    formulas: [
      { nombre: 'Definición', tex: R`\log_b N = x \iff b^x = N` },
      { nombre: 'Producto y cociente', tex: R`\log(a\cdot b) = \log a + \log b \qquad \log\frac{a}{b} = \log a - \log b` },
      { nombre: 'Potencia', tex: R`\log a^n = n\log a` },
      { nombre: 'Cambio de base', tex: R`\log_b N = \frac{\log N}{\log b}` },
    ],
  },
  {
    titulo: 'Valor absoluto',
    leccion: 'absoluto',
    formulas: [
      { nombre: 'Distancia', tex: R`|x - c| = \text{distancia entre } x \text{ y } c` },
      { nombre: 'Menor que', tex: R`|x - c| < r \iff c - r < x < c + r` },
      { nombre: 'Mayor que', tex: R`|x - c| > r \iff x < c - r \ \text{ o }\ x > c + r` },
    ],
  },
  {
    titulo: 'Trigonometría',
    leccion: 'trigonometria',
    formulas: [
      { nombre: 'Razones', tex: R`\text{sen}\,\alpha = \frac{\text{opuesto}}{\text{hipotenusa}} \quad \cos\alpha = \frac{\text{contiguo}}{\text{hipotenusa}} \quad \tan\alpha = \frac{\text{opuesto}}{\text{contiguo}}` },
      { nombre: 'Identidades fundamentales', tex: R`\text{sen}^2\alpha + \cos^2\alpha = 1 \qquad \tan\alpha = \frac{\text{sen}\,\alpha}{\cos\alpha} \qquad 1 + \tan^2\alpha = \frac{1}{\cos^2\alpha}` },
      { nombre: 'Ángulos notables', tex: R`\begin{array}{c|ccc} & 30° & 45° & 60° \\ \hline \text{sen} & \frac{1}{2} & \frac{\sqrt{2}}{2} & \frac{\sqrt{3}}{2} \\[4pt] \cos & \frac{\sqrt{3}}{2} & \frac{\sqrt{2}}{2} & \frac{1}{2} \\[4pt] \tan & \frac{\sqrt{3}}{3} & 1 & \sqrt{3} \end{array}` },
      { nombre: 'Radianes', tex: R`180° = \pi \text{ rad}` },
      { nombre: 'Reducción al primer cuadrante', tex: R`\begin{aligned} \text{sen}(180° - \alpha) &= \text{sen}\,\alpha & \cos(180° - \alpha) &= -\cos\alpha \\ \text{sen}(180° + \alpha) &= -\text{sen}\,\alpha & \cos(180° + \alpha) &= -\cos\alpha \\ \text{sen}(360° - \alpha) &= -\text{sen}\,\alpha & \cos(360° - \alpha) &= \cos\alpha \end{aligned}` },
    ],
  },
  {
    titulo: 'Suma de ángulos y ángulo doble',
    leccion: 'trigonometria2',
    formulas: [
      { nombre: 'Seno de la suma y la resta', tex: R`\text{sen}(\alpha \pm \beta) = \text{sen}\,\alpha\cos\beta \pm \cos\alpha\,\text{sen}\,\beta` },
      { nombre: 'Coseno de la suma y la resta', tex: R`\cos(\alpha \pm \beta) = \cos\alpha\cos\beta \mp \text{sen}\,\alpha\,\text{sen}\,\beta` },
      { nombre: 'Tangente de la suma', tex: R`\tan(\alpha + \beta) = \frac{\tan\alpha + \tan\beta}{1 - \tan\alpha\tan\beta}` },
      { nombre: 'Ángulo doble', tex: R`\text{sen}\,2\alpha = 2\,\text{sen}\,\alpha\cos\alpha \qquad \cos 2\alpha = \cos^2\alpha - \text{sen}^2\alpha` },
      { nombre: 'Ángulo mitad', tex: R`\text{sen}^2\frac{\alpha}{2} = \frac{1 - \cos\alpha}{2} \qquad \cos^2\frac{\alpha}{2} = \frac{1 + \cos\alpha}{2}` },
    ],
  },
  {
    titulo: 'Triángulos',
    leccion: 'triangulos',
    formulas: [
      { nombre: 'Teorema del seno', tex: R`\frac{a}{\text{sen}\,A} = \frac{b}{\text{sen}\,B} = \frac{c}{\text{sen}\,C}` },
      { nombre: 'Teorema del coseno', tex: R`a^2 = b^2 + c^2 - 2bc\cos A \qquad \cos A = \frac{b^2 + c^2 - a^2}{2bc}` },
      { nombre: 'Área', tex: R`S = \frac{1}{2}bc\,\text{sen}\,A` },
      { nombre: 'Área con los tres lados (Herón)', tex: R`S = \sqrt{p(p - a)(p - b)(p - c)}, \quad p = \frac{a + b + c}{2}` },
    ],
  },
  {
    titulo: 'Números complejos',
    leccion: 'complejos',
    formulas: [
      { nombre: 'Unidad imaginaria', tex: R`i^2 = -1 \qquad i^3 = -i \qquad i^4 = 1` },
      { nombre: 'Módulo y argumento', tex: R`|z| = \sqrt{a^2 + b^2} \qquad \tan\alpha = \frac{b}{a}`, nota: 'Mira en qué cuadrante está el punto antes de dar el ángulo.' },
      { nombre: 'Conjugado', tex: R`z = a + bi,\ \ \overline{z} = a - bi \qquad z\cdot\overline{z} = |z|^2` },
      { nombre: 'En forma polar', tex: R`r_\alpha\cdot s_\beta = (rs)_{\alpha + \beta} \qquad \frac{r_\alpha}{s_\beta} = \left(\frac{r}{s}\right)_{\alpha - \beta} \qquad (r_\alpha)^n = (r^n)_{n\alpha}` },
      { nombre: 'Raíces n-ésimas', tex: R`\sqrt[n]{r_\alpha} = \left(\sqrt[n]{r}\right)_{\frac{\alpha + 360°k}{n}}, \quad k = 0, \ldots, n - 1` },
    ],
  },
  {
    titulo: 'Vectores',
    leccion: 'vectores',
    formulas: [
      { nombre: 'Vector entre dos puntos', tex: R`\overrightarrow{AB} = (b_1 - a_1,\ b_2 - a_2)` },
      { nombre: 'Módulo', tex: R`|\vec{u}| = \sqrt{u_1^2 + u_2^2}` },
      { nombre: 'Producto escalar', tex: R`\vec{u}\cdot\vec{v} = u_1v_1 + u_2v_2 = |\vec{u}||\vec{v}|\cos\alpha`, nota: 'Si vale 0, son perpendiculares.' },
      { nombre: 'Punto medio', tex: R`M = \left(\frac{a_1 + b_1}{2}, \frac{a_2 + b_2}{2}\right)` },
    ],
  },
  {
    titulo: 'Rectas',
    leccion: 'rectas',
    formulas: [
      { nombre: 'Punto y pendiente', tex: R`y - y_0 = m(x - x_0) \qquad m = \frac{y_2 - y_1}{x_2 - x_1}` },
      { nombre: 'General', tex: R`Ax + By + C = 0 \qquad \vec{n} = (A, B) \qquad m = -\frac{A}{B}` },
      { nombre: 'Paralelas y perpendiculares', tex: R`m' = m \qquad m' = -\frac{1}{m}` },
      { nombre: 'Distancia de un punto a una recta', tex: R`d = \frac{|Ax_0 + By_0 + C|}{\sqrt{A^2 + B^2}}` },
    ],
  },
  {
    titulo: 'Funciones',
    leccion: 'funciones',
    formulas: [
      { nombre: 'Dominio', tex: R`\frac{f}{g}:\ g \neq 0 \qquad \sqrt{f}:\ f \geq 0 \qquad \ln f:\ f > 0` },
      { nombre: 'Composición', tex: R`(g \circ f)(x) = g(f(x))` },
      { nombre: 'Inversa', tex: R`f^{-1}(f(x)) = x` },
      { nombre: 'Traslaciones', tex: R`f(x) + k:\ \text{sube } k \qquad f(x + k):\ \text{va } k \text{ a la izquierda}` },
      { nombre: 'Simetrías', tex: R`f(-x) = f(x):\ \text{par} \qquad f(-x) = -f(x):\ \text{impar}` },
    ],
  },
  {
    titulo: 'Límites y asíntotas',
    leccion: 'limites',
    formulas: [
      { nombre: 'Número e', tex: R`\lim_{x \to \infty}\left(1 + \frac{1}{x}\right)^x = e` },
      { nombre: 'Indeterminación 1 elevado a infinito', tex: R`\lim f(x)^{g(x)} = e^{\lim g(x)(f(x) - 1)}` },
      { nombre: 'Asíntotas vertical y horizontal', tex: R`x = a:\ \lim_{x \to a} f(x) = \pm\infty \qquad y = L:\ \lim_{x \to \infty} f(x) = L` },
      { nombre: 'Asíntota oblicua', tex: R`y = mx + n: \quad m = \lim_{x \to \infty}\frac{f(x)}{x} \qquad n = \lim_{x \to \infty}(f(x) - mx)` },
    ],
  },
  {
    titulo: 'Derivadas',
    leccion: 'derivadas',
    formulas: [
      { nombre: 'Definición', tex: R`f'(a) = \lim_{h \to 0}\frac{f(a + h) - f(a)}{h}` },
      { nombre: 'Tabla', tex: R`\begin{array}{c|c} f & f' \\ \hline x^n & nx^{n-1} \\[2pt] \sqrt{x} & \frac{1}{2\sqrt{x}} \\[5pt] e^x & e^x \\[2pt] a^x & a^x\ln a \\[2pt] \ln x & \frac{1}{x} \\[5pt] \text{sen}\,x & \cos x \\[2pt] \cos x & -\text{sen}\,x \\[2pt] \tan x & \frac{1}{\cos^2 x} \end{array}` },
      { nombre: 'Producto', tex: R`(f\cdot g)' = f'g + fg'` },
      { nombre: 'Cociente', tex: R`\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^2}` },
      { nombre: 'Regla de la cadena', tex: R`\left(f(g(x))\right)' = f'(g(x))\cdot g'(x)` },
    ],
  },
  {
    titulo: 'Aplicaciones de la derivada',
    leccion: 'aplicaciones',
    formulas: [
      { nombre: 'Recta tangente', tex: R`y - f(a) = f'(a)(x - a)` },
      { nombre: 'Crecimiento', tex: R`f' > 0:\ \text{crece} \qquad f' < 0:\ \text{decrece}` },
      { nombre: 'Máximos y mínimos', tex: R`f'(a) = 0 \ \text{ y }\ f''(a) < 0:\ \text{máximo} \qquad f''(a) > 0:\ \text{mínimo}` },
    ],
  },
  {
    titulo: 'Probabilidad',
    leccion: 'probabilidad',
    formulas: [
      { nombre: 'Contrario', tex: R`P(\overline{A}) = 1 - P(A)` },
      { nombre: 'Unión', tex: R`P(A \cup B) = P(A) + P(B) - P(A \cap B)` },
      { nombre: 'Condicionada', tex: R`P(A \mid B) = \frac{P(A \cap B)}{P(B)}` },
      { nombre: 'Independientes', tex: R`P(A \cap B) = P(A)\cdot P(B)` },
      { nombre: 'Probabilidad total', tex: R`P(D) = P(A)P(D \mid A) + P(B)P(D \mid B)` },
      { nombre: 'Bayes', tex: R`P(A \mid D) = \frac{P(A)\cdot P(D \mid A)}{P(D)}` },
    ],
  },
  {
    titulo: 'Estadística y distribuciones',
    leccion: 'distribuciones',
    formulas: [
      { nombre: 'Media y desviación típica', tex: R`\overline{x} = \frac{\sum x_i}{n} \qquad \sigma = \sqrt{\frac{\sum x_i^2}{n} - \overline{x}^2}` },
      { nombre: 'Covarianza y correlación', tex: R`\sigma_{xy} = \frac{\sum x_iy_i}{n} - \overline{x}\,\overline{y} \qquad r = \frac{\sigma_{xy}}{\sigma_x\sigma_y}` },
      { nombre: 'Recta de regresión', tex: R`y - \overline{y} = \frac{\sigma_{xy}}{\sigma_x^2}(x - \overline{x})` },
      { nombre: 'Binomial B(n, p)', tex: R`P(X = k) = \binom{n}{k}p^k(1 - p)^{n-k} \qquad \mu = np \qquad \sigma = \sqrt{np(1 - p)}` },
      { nombre: 'Números combinatorios', tex: R`\binom{n}{k} = \frac{n!}{k!\,(n - k)!}` },
      { nombre: 'Normal: tipificar', tex: R`Z = \frac{X - \mu}{\sigma} \qquad P(Z \geq z) = 1 - P(Z \leq z)` },
    ],
  },
]
