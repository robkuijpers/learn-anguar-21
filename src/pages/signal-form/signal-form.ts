import { Component, signal } from "@angular/core";
import { form, Field, required, minLength, email, schema, Schema, apply, submit } from "@angular/forms/signals";

// https://www.youtube.com/watch?v=CEAVN_pkCXU
// https://www.codigotipado.com/p/mastering-angular-21-signal-forms

export interface User {
    firstName: string;
    lastName: string;
    email: string;
    notifyByEmail: boolean;
}

const nameSchema: Schema<string> = schema((path) => {
    required(path, { message: 'This field is required' }),
    minLength(path, 3, { message: 'This field is tooshort' })
});

@Component({
  selector: "app-signal-form",
  imports: [Field],
  template: `
    <h3 class="feature-title">Signal form</h3>
    <div>
        <form class="form" submit="onSubmit($event)">
            <input [field]="signupForm.firstName" placeholder="Enter your name" type="text" />
            @for( error of signupForm.firstName().errors(); track error ) {
                @if(signupForm.firstName().dirty()) {
                    <div class="error"> {{ error.message }} </div>
                }
            }

            <input [field]="signupForm.lastName" placeholder="Enter your last name" type="text" />
            @for( error of signupForm.lastName().errors(); track error ) {
                 @if(signupForm.lastName().dirty()) {
                    <div class="error"> {{ error.message }} </div>
                 }
            }

            <input [field]="signupForm.email" placeholder="Provide valid email" type="email" />
            @for( error of signupForm.email().errors(); track error ) {
                 @if(signupForm.email().dirty()) {
                    <div class="error"> {{ error.message }} </div>
                 }
            }

            <label> Notify by email:
                <input [field]="signupForm.notifyByEmail" type="checkbox" />
            </label>

            <button [disabled]="signupForm().submitting() || !signupForm().valid()" type="submit">Submit</button>
        </form>
    </div>`,
  styles: [`
    form {
        border: 1px solid darkgray;
        border-radius: 8px;
        padding: 12px;
        width: 500px;
        min-height: 300px;
        display: grid;
        gap: 1rem;
        padding: 20px;
    }

    input {
        padding: 0.5rem;
        font-size: 1rem;
        border: 1px solid #ccc;
        border-radius: 4px;
    }

    button {
        border: 1px solid darkblue;
        border-radius: 4px;
        padding: 0.5rem 1rem;
        font-size: 1rem;
        color: darkblue;

        &:disabled {
            background-color: lightgray;
            color: gray;
            border-color: gray;
        }

        &:hover:not(:disabled) {
            background: #e6e6eb
        }
    }
    .error {
        color: red;
    }
  `],
})
export class SignalFormPage {

    protected readonly user = signal<User>({
        firstName: '',
        lastName: '',
        email: '',
        notifyByEmail:  false,
    });

    protected readonly signupForm = form(this.user, (path) => {
        apply(path.firstName, nameSchema);
        //required(path.firstName, { message: 'Firstname is required' }),
        //minLength(path.firstName, 3, { message: 'Firstnamne is tooshort' })

        required(path.lastName, { message: 'Lastname is required' }),
        minLength(path.lastName, 3, { message: 'Lastname is too short' }),

        email(path.email, { message: 'Invalid email address' }),
        required(path.email, {
            when: ({valueOf}) => valueOf(path.notifyByEmail) === true,
            message: 'Email is required',
        })
    });

    constructor() {
        this.signupForm.firstName().value.set('Rob');
    }

    onSubmit(event: Event) {
        submit(this.signupForm, async (form) => {
            try {
                await fetch('https://example.com/api/signup', {
                   method: 'POST',
                   headers: {
                     'Content-Type': 'application/json',
                   },
                   body: JSON.stringify(form().value()),
                });
                alert('Form submitted successfully!');
                form().reset();
                return undefined;
            } catch (e) {
                return [{
                    kind: 'server',
                    field: form.email, // general error not tied to a specific field
                    message: (e as Error).message // 'Submission failed due to server error'
                }];
            }
        });
        event.preventDefault();
    }
}
