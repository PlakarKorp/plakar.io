# syntax=docker/dockerfile:1
# Packages an already built public/. The Caddyfile comes from the Helm chart.
FROM registry.plakar.io/infrastructure/caddy:2.11.9-1

# Media is most of the site and rarely changes: in its own layer, a release that
# only touches pages does not push or pull it again.
COPY --parents \
	public/./**/*.png public/./**/*.webp public/./**/*.jpg public/./**/*.mp4 \
	public/./**/*.mov public/./**/*.wav public/./**/*.zip \
	/srv/
COPY \
	--exclude=**/*.png --exclude=**/*.webp --exclude=**/*.jpg --exclude=**/*.mp4 \
	--exclude=**/*.mov --exclude=**/*.wav --exclude=**/*.zip \
	public/ /srv/
