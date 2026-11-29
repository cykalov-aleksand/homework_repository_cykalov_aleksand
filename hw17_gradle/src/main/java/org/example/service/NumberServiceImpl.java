package org.example.service;


import io.grpc.stub.StreamObserver;
import org.example.grpc.FirstLastRequest;
import org.example.grpc.NumberMessage;
import org.example.grpc.NumberServiceGrpc;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class NumberServiceImpl extends NumberServiceGrpc.NumberServiceImplBase {

    private static final ExecutorService EXECUTOR = Executors.newCachedThreadPool();

    @Override
    public void getNumbers(FirstLastRequest request, StreamObserver<NumberMessage> responseObserver) {
        long first = request.getFirstValue();
        long last = request.getLastValue();

        EXECUTOR.execute(() -> {
            try {
                for (long v = first + 1; v <= last; v++) {
                    responseObserver.onNext(
                            NumberMessage.newBuilder()
                                    .setValue(v)
                                    .build()
                    );
                    if (v < last) {
                        Thread.sleep(2000);
                    }
                }
                responseObserver.onCompleted();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                responseObserver.onError(e);
            }
        });
    }
}

