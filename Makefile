build:
	npx vite build
	rm -rf docs
	cp -r dist docs
	printf '/*    /index.html   200\n' > docs/_redirects
	touch docs/.nojekyll

get:
	git pull --rebase --autostash

deploy: build
	WRANGLER_SEND_METRICS=false npx wrangler pages deploy dist --project-name=azis-site --branch=master --commit-dirty=true

push: get
	git add -A
	git commit -m "$(m)"
	git push

.PHONY: build get deploy push
