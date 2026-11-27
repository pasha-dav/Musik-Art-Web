const { src, dest, series, parallel, watch } = require('gulp');
const fs = require('fs');
const pug = require('gulp-pug');
const sass = require('gulp-sass')(require('sass'));
const autoprefixer = require('gulp-autoprefixer');
const cleanCSS = require('gulp-clean-css');
const rename = require('gulp-rename');
const browserSync = require('browser-sync').create();

const isDev = process.argv.includes('dev');

function clean(done) {
  fs.rmSync('dist', { recursive: true, force: true });
  done();
}

function html() {
  return src(['src/pug/*.pug', '!src/pug/_*.pug', '!src/pug/layout.pug'])
    .pipe(pug({ pretty: true }))
    .pipe(dest('dist'));
}

function styles() {
  const compiler = sass({ outputStyle: 'expanded' });
  if (isDev) compiler.on('error', sass.logError);
  let stream = src('src/scss/main.scss')
    .pipe(compiler)
    .pipe(autoprefixer())
    .pipe(cleanCSS())
    .pipe(rename('style.css'))
    .pipe(dest('dist/css'));
  if (isDev) stream = stream.pipe(browserSync.stream());
  return stream;
}

function images() {
  return src('src/img/**/*').pipe(dest('dist/img'));
}

function serve(done) {
  browserSync.init({ server: 'dist', notify: false, open: true });
  done();
}

function reload(done) {
  browserSync.reload();
  done();
}

function watcher() {
  watch('src/pug/**/*.pug', series(html, reload));
  watch('src/scss/**/*.scss', styles);
  watch('src/img/**/*', series(images, reload));
}

const build = series(clean, parallel(html, styles, images));

exports.build = build;
exports.dev = series(build, serve, watcher);
exports.default = build;
