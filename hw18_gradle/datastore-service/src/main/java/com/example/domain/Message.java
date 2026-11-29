package com.example.domain;


import org.jspecify.annotations.NonNull;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

@Table("message")
public record Message(@Id Long id, @NonNull String roomId, @NonNull String msgText) {}

