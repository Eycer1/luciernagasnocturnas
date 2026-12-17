# 🌟 Luciérnagas Nocturnas - Sitio Web Oficial

![Luciérnagas Banner](./assets/logo-sin-bg.png)

## 📖 Sobre el Proyecto

**Luciérnagas Nocturnas** es una organización humanitaria dedicada a llevar esperanza, apoyo y recursos a niños en situación vulnerable en Venezuela. Este repositorio contiene el código del sitio web oficial de la organización, diseñado para informar sobre nuestras campañas y facilitar la participación de la comunidad.

### 🎯 Visión
Convertirnos en el puente indiscutible entre quienes desean ayudar y quienes necesitan ayuda, creando un ecosistema de solidaridad transparente y eficaz.

### 🚀 Misión
Ejecutar campañas de alto impacto que provean no solo bienes materiales (ropa, alimentos), sino también soporte emocional (juguetes, compañía) a niños en situación vulnerable.

---

## ✨ Características del Sitio Web

- **🎨 Diseño Moderno y Responsivo**: Interfaz elegante con TailwindCSS que se adapta a todos los dispositivos
- **⏱️ Contador en Tiempo Real**: Cuenta regresiva dinámica hasta el próximo evento
- **💳 Sistema de Donaciones**: Información clara sobre cómo apoyar con datos bancarios copiables
- **🎭 Animaciones Suaves**: Experiencia visual atractiva con AOS (Animate On Scroll)
- **📱 Optimizado para Móviles**: Menú hamburguesa y diseño mobile-first
- **♿ Accesible**: Navegación clara y estructura semántica

---

## 🛠️ Tecnologías Utilizadas

- **HTML5**: Estructura semántica del sitio
- **CSS3**: Estilos personalizados y efectos visuales
- **JavaScript (Vanilla)**: Interactividad y funcionalidades dinámicas
- **[TailwindCSS](https://tailwindcss.com/)**: Framework CSS utility-first (v3.x via CDN)
- **[AOS Library](https://michalsnik.github.io/aos/)**: Animaciones al hacer scroll
- **[Font Awesome](https://fontawesome.com/)**: Iconografía (v6.4.0)
- **Google Fonts**: Tipografías Merriweather y Plus Jakarta Sans

---

## 📂 Estructura del Proyecto

```
luciernagas-web/
│
├── index.html          # Página principal
├── actividades/        # Una página (artículo de blog) por actividad realizada
├── README.md           # Documentación del proyecto
│
└── assets/
    ├── logo-sin-bg.png # Logo de la organización
    ├── favicon.ico     # Icono del sitio
    └── actividades/    # Fotos de cada actividad realizada (una carpeta por actividad)
```

---

## 🚀 Instalación y Uso

### Prerrequisitos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Conexión a internet (para cargar librerías desde CDN)

### Opción 1: Visualización Local

1. **Clona el repositorio**:
   ```bash
   git clone https://github.com/tu-usuario/luciernagas-web.git
   cd luciernagas-web
   ```

2. **Abre el archivo**:
   - Haz doble clic en `index.html`, o
   - Usa un servidor local como Live Server en VS Code

### Opción 2: Servidor Local (Recomendado)

```bash
# Con Python 3
python -m http.server 8000

# Con Node.js (usando npx)
npx http-server -p 8000

# Con PHP
php -S localhost:8000
```

Luego abre tu navegador en `http://localhost:8000`

---

## 🎨 Personalización

### Colores del Tema

El sitio utiliza una paleta de colores personalizada definida en TailwindCSS:

```javascript
colors: {
  'night': '#0F253E',        // Azul oscuro principal
  'night-light': '#1B3B5F',  // Azul oscuro secundario
  'firefly': '#FDCB58',      // Amarillo/dorado principal
  'firefly-light': '#FFE082', // Amarillo claro
}
```

### Modificar el Evento Principal

1. Cambia la fecha del contador al inicio del último `<script>` de `index.html`:

```javascript
const EVENT_DATE = new Date('2026-12-23T00:00:00-04:00'); // hora de Venezuela
```

2. Actualiza el título, la fecha y el texto en la sección `#proyecto`.

Cuando pasa la fecha, el contador muestra automáticamente "¡LLEGÓ EL DÍA!" ese día y luego un mensaje de agradecimiento.

### Publicar una Actividad Realizada (blog)

Cada actividad tiene su propia página dentro de `actividades/`.

1. Crea la carpeta `assets/actividades/AAAA-nombre-corto/` con `portada.webp` y `foto-01.webp`, `foto-02.webp`, …
2. Copia `actividades/destellos-de-ano-nuevo-2025.html` con el nombre nuevo (por ejemplo `actividades/platos-navidenos-la-guaira-2026.html`) y cambia: título, metadatos (`<meta>`), fecha, lugar, cifras, texto, la constante `CARPETA` y la lista `FOTOS`.
3. En `index.html`, sección `#actividades`, copia el `<article>` de la tarjeta, ponlo **de primero** y cambia enlace, foto y textos.

Para convertir fotos a WebP sin perder calidad: `magick foto.jpg -resize 1080x\> -quality 84 foto-01.webp`

### Actualizar Datos Bancarios

Modifica las secciones de Pago Móvil y Transferencia en la sección `#apoyar` (líneas ~308-340).

---

## ☁️ Despliegue (Cloudflare Workers)

El sitio es estático y se publica en Cloudflare Workers (plan gratuito), igual que eycer-web.

**Automático:** GitHub Actions ([`.github/workflows/desplegar.yml`](.github/workflows/desplegar.yml)) publica con cada push a `main` (también se puede lanzar a mano desde la pestaña *Actions* → *Run workflow*). En los pull request solo valida, sin publicar.

Necesita dos secretos en GitHub (*Settings → Secrets and variables → Actions*):

| Secreto | De dónde sale |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare → *My Profile → API Tokens → Create Token*, plantilla **Edit Cloudflare Workers** |
| `CLOUDFLARE_ACCOUNT_ID` | `220ffb7ab934020e50c4f019541bc467` (Cloudflare → *Workers & Pages*, columna derecha) |

**Manual** (desde una computadora):

```bash
npx wrangler login      # solo la primera vez en cada computadora
npx wrangler deploy     # publica la carpeta actual
npx wrangler dev --var ENTORNO:local   # vista previa local en http://localhost:8787
```

- `wrangler.jsonc`: configuración. `worker/index.js`: redirige http y el dominio sin `www` a `https://www.organizacionluciernagas.com.ve`.
- `.assetsignore`: archivos que **no** se publican (README, configuración, .git).
- `_headers`: cabeceras de seguridad y caché de imágenes. `404.html`: página de error.
- Cloudflare quita la extensión `.html` de las URLs (`/actividades/destellos-de-ano-nuevo-2025`).

---

## 📱 Secciones del Sitio

| Sección | ID | Descripción |
|---------|----|----- |
| **Hero** | `#inicio` | Encabezado principal con llamado a la acción |
| **Visión y Misión** | `#vision` | Información sobre los objetivos de la organización |
| **Próximo Proyecto** | `#proyecto` | Detalles del próximo evento con countdown |
| **Actividades** | `#actividades` | Tarjetas de actividades realizadas; cada una abre su página en `actividades/` |
| **Cómo Apoyar** | `#apoyar` | Opciones de donación y voluntariado |
| **Footer** | - | Contacto y redes sociales |

---

## 🌐 Redes Sociales y Contacto

- **Instagram**: [@orgluciernagas.ve](https://www.instagram.com/orgluciernagas.ve/)
- **WhatsApp**: [+58 416-2000247](https://wa.me/584162000247)
- **Email**: luciernagasnocturnas.ve@gmail.com

---

## 🤝 Cómo Contribuir

Si deseas mejorar este sitio web, sigue estos pasos:

1. Haz un fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Realiza tus cambios y haz commit (`git commit -m 'Añadir nueva funcionalidad'`)
4. Sube tus cambios (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

### Ideas de Mejoras

- [x] Agregar galería de fotos de eventos pasados
- [x] Sistema de blog o noticias
- [ ] Dashboard de impacto con estadísticas
- [ ] Integración con API de pagos
- [ ] Modo oscuro/claro
- [ ] Múltiples idiomas (i18n)

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - consulta el archivo `LICENSE` para más detalles.

---

## 👥 Equipo

Desarrollado con ❤️ por el equipo de **Luciérnagas Nocturnas**

---

## 🙏 Agradecimientos

- A todos los voluntarios que hacen posible nuestra misión
- A las personas que confían en nuestra labor y donan
- A la comunidad open-source por las herramientas utilizadas

---

<div align="center">

### 💛 ¡Juntos iluminamos vidas! 💛

**[Ver Sitio Web](https://www.organizacionluciernagas.com.ve)** • **[Reportar un Bug](https://github.com/tu-usuario/luciernagas-web/issues)** • **[Solicitar Feature](https://github.com/tu-usuario/luciernagas-web/issues)**

</div>
