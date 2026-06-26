FROM gcc:13

RUN apt-get update && \
    apt-get install -y time && \
    rm -rf /var/lib/apt/lists/*

RUN useradd -m sandbox

RUN mkdir /workspace && \chown sandbox:sandbox /workspace

USER  sandbox

WORKDIR /workspace

CMD ["bash"]