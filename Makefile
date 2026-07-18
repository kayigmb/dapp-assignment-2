.PHONY: install compile test node deploy deploy-localhost hash clean

install:
	pnpm install

compile:
	pnpm run compile

test:
	pnpm run test

node:
	pnpm run node

deploy:
	pnpm run deploy

deploy-localhost:
	pnpm run deploy:localhost

hash:
	pnpm run hash $(FILE)

clean:
	rm -rf artifacts cache
