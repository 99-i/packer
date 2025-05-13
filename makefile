EMCC           = emcc
EMCC_FLAGS     = -s USE_WEBGL2=1 \
                 -s EXPORTED_RUNTIME_METHODS='["ccall"]' \
                 -O3

WASM_SRC_DIR   = wasm
WASM_OUT_DIR   = static/wasm

MODULES        = $(notdir $(wildcard $(WASM_SRC_DIR)/*))

.PHONY: all clean

all: $(MODULES)

$(MODULES):
	@echo "Building WASM module '$@'..."
	@mkdir -p $(WASM_OUT_DIR)/$@
	$(EMCC) $(WASM_SRC_DIR)/$@/*.c $(EMCC_FLAGS) -o $(WASM_OUT_DIR)/$@/mod.js

clean:
	@echo "Cleaning all generated WASM modules..."
	rm -rf $(WASM_OUT_DIR)/*
