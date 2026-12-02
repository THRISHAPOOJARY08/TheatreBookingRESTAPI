
package com.example.theatre.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "booking_id_lock")
public class BookingIdLock {

    @Id
    private Integer id;

    public BookingIdLock() {
    }

    public BookingIdLock(Integer id) {
        this.id = id;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }
}
