package com.hospital.backend.mail;

// One email waiting to be sent
public record Mail(String to, String subject, String body) {}
