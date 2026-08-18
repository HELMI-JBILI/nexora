import { UseFormReturn } from "react-hook-form";
import { ApplicationFormSchema } from "../schema";
import { FieldWrapper, TextInput } from "../../../components/FormFields";

export function StepPersonal({ form }: { form: UseFormReturn<ApplicationFormSchema> }) {
  const { register, formState: { errors } } = form;

  return (
    <div className="space-y-5">
      <h2 className="font-display text-xl font-semibold text-white">Personal Information</h2>

      <div className="grid sm:grid-cols-2 gap-5">
        <FieldWrapper label="First Name" htmlFor="first_name" error={errors.first_name?.message}>
          <TextInput id="first_name" {...register("first_name")} error={!!errors.first_name} autoComplete="given-name" />
        </FieldWrapper>
        <FieldWrapper label="Last Name" htmlFor="last_name" error={errors.last_name?.message}>
          <TextInput id="last_name" {...register("last_name")} error={!!errors.last_name} autoComplete="family-name" />
        </FieldWrapper>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <FieldWrapper label="Email" htmlFor="email" error={errors.email?.message}>
          <TextInput id="email" type="email" {...register("email")} error={!!errors.email} autoComplete="email" />
        </FieldWrapper>
        <FieldWrapper label="Phone Number" htmlFor="phone" error={errors.phone?.message}>
          <TextInput id="phone" type="tel" {...register("phone")} error={!!errors.phone} autoComplete="tel" />
        </FieldWrapper>
      </div>

      <FieldWrapper label="Date of Birth" htmlFor="date_of_birth" optional>
        <TextInput id="date_of_birth" type="date" {...register("date_of_birth")} />
      </FieldWrapper>

      <div className="grid sm:grid-cols-2 gap-5">
        <FieldWrapper label="Country" htmlFor="country" error={errors.country?.message}>
          <TextInput id="country" {...register("country")} error={!!errors.country} autoComplete="country-name" />
        </FieldWrapper>
        <FieldWrapper label="City" htmlFor="city" error={errors.city?.message}>
          <TextInput id="city" {...register("city")} error={!!errors.city} autoComplete="address-level2" />
        </FieldWrapper>
      </div>

      <FieldWrapper label="Current Location" htmlFor="current_location" optional>
        <TextInput id="current_location" placeholder="e.g. Currently based in Tunis, Tunisia" {...register("current_location")} />
      </FieldWrapper>

      <FieldWrapper label="Address" htmlFor="address" optional>
        <TextInput id="address" {...register("address")} autoComplete="street-address" />
      </FieldWrapper>
    </div>
  );
}
