package com.hospital.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "appointments")
public class Appointment {

    public enum Status { BOOKED, CANCELLED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(optional = false)
    @JoinColumn(name = "slot_id")
    private Slot slot;

    @Column(length = 1000)
    private String problemText;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    // Holds the slot id while booked, empty once cancelled.
    // "unique" means two active bookings can't share a slot.
    @Column(unique = true)
    private Long activeSlotId;

    private Integer tokenNumber;

    private Boolean cancelledByHospital;
    private Boolean reminderSent;
    private Boolean followUpSent;

    protected Appointment() {}

    public Appointment(User user, Slot slot, String problemText, int tokenNumber) {
        this.user = user;
        this.slot = slot;
        this.problemText = problemText;
        this.status = Status.BOOKED;
        this.activeSlotId = slot.getId();
        this.tokenNumber = tokenNumber;
    }

    public void cancel() {
        this.status = Status.CANCELLED;
        this.activeSlotId = null;
    }

    public void cancelByHospital() {
        cancel();
        this.cancelledByHospital = true;
    }

    public boolean isCancelledByHospital() { return Boolean.TRUE.equals(cancelledByHospital); }
    public boolean isReminderSent() { return Boolean.TRUE.equals(reminderSent); }
    public void markReminderSent() { this.reminderSent = true; }
    public boolean isFollowUpSent() { return Boolean.TRUE.equals(followUpSent); }
    public void markFollowUpSent() { this.followUpSent = true; }
    public Long getId() { return id; }
    public User getUser() { return user; }
    public Slot getSlot() { return slot; }
    public String getProblemText() { return problemText; }
    public Status getStatus() { return status; }
    public Integer getTokenNumber() { return tokenNumber; }
}