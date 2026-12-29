# Multi Agent Demo

An earlier variant of the Coral Protocol demo in
[Autonomus-Buisness](https://github.com/Abrar5510/Autonomus-Buisness). Unfinished: the page and the backend work
together, but they have not been run against a real Coral Server.

![A session with two agents, answered by a stand-in server](docs/session.jpg)

The replies in the picture come from a local stand-in, not from Coral Server.

> [!TIP]
> Updated for Coral Server v1

## Prerequisites

```bash
./check-dependencies.sh
```

This script will automatically check for valid versions of all prerequisites.

## Running Coral Server

First, make sure you have pulled the coral-server submodule:
```bash
git submodule init
git submodule update
```

Now, we can cd into the coral-server folder, and start it.

```bash
cd coral-server
REGISTRY_FILE_PATH="../registry.toml" ./gradlew run
```

> [!NOTE]
> We use the `REGISTRY_FILE_PATH` environment variable to tell Coral Server where our custom `registry.toml` is.

## Running Coral Studio

```bash
npx @coral-protocol/coral-studio
```

We can then visit Coral Studio at [http://localhost:3000/](http://localhost:3000/)

## Running the page

```bash
cd backend && npm install && node server.js
cd frontend && npm install && npm run dev    # in another terminal, http://localhost:5173
```

The agents on the page come from `registry.toml`.

# What next?
Check out our [docs](https://docs.coralprotocol.org/) for more information on how Coral Studio works, how to write agents that work with Coral, and using Coral in your applications.
