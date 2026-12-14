package com.vvrealestate.validation;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;

import java.lang.annotation.*;
import java.util.regex.Pattern;

@Documented
@Constraint(validatedBy = IndianMobile.Validator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface IndianMobile {
    String message() default "Please enter a valid 10-digit Indian mobile number";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};

    class Validator implements ConstraintValidator<IndianMobile, String> {
        private static final Pattern PATTERN = Pattern.compile("^(?:\\+91[\\s-]?|0)?[6-9]\\d{9}$");

        @Override
        public boolean isValid(String value, ConstraintValidatorContext context) {
            if (value == null || value.isBlank()) {
                return false;
            }
            String cleaned = value.replaceAll("[\\s-]", "");
            return PATTERN.matcher(cleaned).matches();
        }
    }
}
