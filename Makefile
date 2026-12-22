# r160 is the last classic script build exposing the global THREE object.
# r163 drops WebGL 1 support needed by older machines.
THREE_URL := https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js
THREE_SHA256 := 170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa

.PHONY: all vendor clean
all: web/three.min.js tiny/tinytown-i386

vendor: web/three.min.js

web/three.min.js:
	curl -fsSL $(THREE_URL) -o $@.tmp
	echo '$(THREE_SHA256)  $@.tmp' | sha256sum -c -
	mv $@.tmp $@

tiny/tinytown-i386: tiny/tinytown.c
	$(CC) $(CPPFLAGS) -O2 $(CFLAGS) -m32 -static -s $(LDFLAGS) -o $@ $< $(LDLIBS)

clean:
	$(RM) tiny/tinytown-i386 web/three.min.js.tmp
