import { AccountPart } from "./AccountPart";
import { AuthPage, CallAdvice } from "./AuthPage";
import { ContactPart } from "./ContactPart";
import { StepForm } from "./StepForm";

export const RecoverPage = () => <AuthPage art={<CallAdvice action="Call {}" text="Call us if you no longer use the email or mobile number on your account, or visit your branch to update them." title="Stuck? A person can help." />} isWide mesh="rose" name="Recover password"><StepForm doneText="In the real service, the next step would confirm it’s you before setting a new password. Nothing was sent from this demo." doneTitle="Request received" lastAction="Continue" parts={[<ContactPart key="contact" userLabel="User ID" />, <AccountPart key="account" />]} text="Tell us who you are and which account you hold. This is a demo, so the details are made up and locked." title="Recover your password" /></AuthPage>;
