package com.novahamo.certiflow.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "certificate_sequences")
public class CertificateSequence {

    @Id
    @Column(name = "prefix_year", length = 30)
    private String prefixYear;

    @Column(name = "last_value", nullable = false)
    private long lastValue;

    public CertificateSequence() {}

    public CertificateSequence(String prefixYear, long lastValue) {
        this.prefixYear = prefixYear;
        this.lastValue = lastValue;
    }

    public String getPrefixYear() { return prefixYear; }
    public void setPrefixYear(String prefixYear) { this.prefixYear = prefixYear; }
    public long getLastValue() { return lastValue; }
    public void setLastValue(long lastValue) { this.lastValue = lastValue; }
}
