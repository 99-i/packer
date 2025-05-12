#include <GLES2/gl2.h>
#include <emscripten.h>
#include <emscripten/html5.h>
#include <stdint.h>

#define GRID_W 32
#define GRID_H 32

static EMSCRIPTEN_WEBGL_CONTEXT_HANDLE ctx;
static GLuint tex, program, vbo, ibo;
static uint8_t pixels[GRID_W * GRID_H * 4];

static const char *vertex_shader_src = "attribute vec2 aPos;\n"
                                       "attribute vec2 aUV;\n"
                                       "varying vec2 vUV;\n"
                                       "void main() {\n"
                                       "  vUV = aUV;\n"
                                       "  gl_Position = vec4(aPos, 0.0, 1.0);\n"
                                       "}\n";

static const char *fragment_shader_src =
    "precision mediump float;\n"
    "uniform sampler2D uTex;\n"
    "varying vec2 vUV;\n"
    "void main() {\n"
    "  gl_FragColor = texture2D(uTex, vUV);\n"
    "}\n";

static GLuint compile_shader(GLenum type, const char *src) {
  GLuint shader = glCreateShader(type);
  glShaderSource(shader, 1, &src, NULL);
  glCompileShader(shader);
  return shader;
}

static EM_BOOL on_mouse_down(int eventType, const EmscriptenMouseEvent *e,
                             void *userData) {
  double cw, ch;
  emscripten_get_element_css_size("#workspace", &cw, &ch);
  int x = (int)(e->clientX / cw * GRID_W);
  int y = GRID_H - 1 - (int)(e->clientY / ch * GRID_H);
  int idx = (y * GRID_W + x) * 4;
  pixels[idx + 0] = 255;
  pixels[idx + 1] = 0;
  pixels[idx + 2] = 0;
  pixels[idx + 3] = 255;
  glBindTexture(GL_TEXTURE_2D, tex);
  glTexSubImage2D(GL_TEXTURE_2D, 0, 0, 0, GRID_W, GRID_H, GL_RGBA,
                  GL_UNSIGNED_BYTE, pixels);
  return EM_TRUE;
}

static void draw_frame(void *userData) {
  int vw, vh;
  emscripten_get_canvas_element_size("#workspace", &vw, &vh);
  glViewport(0, 0, vw, vh);
  glClear(GL_COLOR_BUFFER_BIT);
  glUseProgram(program);
  glBindBuffer(GL_ARRAY_BUFFER, vbo);
  glBindBuffer(GL_ELEMENT_ARRAY_BUFFER, ibo);
  glDrawElements(GL_TRIANGLES, 6, GL_UNSIGNED_SHORT, 0);
}

EMSCRIPTEN_KEEPALIVE
void init() {
  EmscriptenWebGLContextAttributes attr;
  emscripten_webgl_init_context_attributes(&attr);
  attr.alpha = false;
  attr.depth = false;
  attr.stencil = false;
  attr.antialias = false;
  ctx = emscripten_webgl_create_context("#workspace", &attr);
  emscripten_webgl_make_context_current(ctx);

  for (int i = 0; i < GRID_W * GRID_H * 4; ++i) {
    pixels[i] = 255;
  }

  glGenTextures(1, &tex);
  glBindTexture(GL_TEXTURE_2D, tex);
  glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_NEAREST);
  glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_NEAREST);
  glTexImage2D(GL_TEXTURE_2D, 0, GL_RGBA, GRID_W, GRID_H, 0, GL_RGBA,
               GL_UNSIGNED_BYTE, pixels);

  GLuint vs = compile_shader(GL_VERTEX_SHADER, vertex_shader_src);
  GLuint fs = compile_shader(GL_FRAGMENT_SHADER, fragment_shader_src);
  program = glCreateProgram();
  glAttachShader(program, vs);
  glAttachShader(program, fs);
  glLinkProgram(program);

  float verts[] = {-1, -1, 0, 0, 1, -1, 1, 0, 1, 1, 1, 1, -1, 1, 0, 1};
  unsigned short idxs[] = {0, 1, 2, 2, 3, 0};
  glGenBuffers(1, &vbo);
  glBindBuffer(GL_ARRAY_BUFFER, vbo);
  glBufferData(GL_ARRAY_BUFFER, sizeof(verts), verts, GL_STATIC_DRAW);
  glGenBuffers(1, &ibo);
  glBindBuffer(GL_ELEMENT_ARRAY_BUFFER, ibo);
  glBufferData(GL_ELEMENT_ARRAY_BUFFER, sizeof(idxs), idxs, GL_STATIC_DRAW);

  glUseProgram(program);
  GLint aPos = glGetAttribLocation(program, "aPos");
  GLint aUV = glGetAttribLocation(program, "aUV");
  glEnableVertexAttribArray(aPos);
  glVertexAttribPointer(aPos, 2, GL_FLOAT, GL_FALSE, 4 * sizeof(float), 0);
  glEnableVertexAttribArray(aUV);
  glVertexAttribPointer(aUV, 2, GL_FLOAT, GL_FALSE, 4 * sizeof(float),
                        (void *)(2 * sizeof(float)));

  emscripten_set_mousedown_callback("#workspace", NULL, EM_TRUE, on_mouse_down);
  emscripten_set_main_loop_arg(draw_frame, NULL, 0, 1);
}
