import { HStack, VStack } from "@/components/features/Flex";
import { FormDef, StatefulForm } from "@/components/features/Form";
import { Card, CardContent } from "@/components/ui/card";
import { generateCoachForm, generateYPForm } from "@/lib/forms/generateForm";
import { submitForm } from "@/lib/forms/submitForm";
import { uploadFile } from "@/lib/forms/uploadFile";
import { Info, Mail } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

const RegistrationForm = ({
  title,
  description,
  role,
  generator
}: {
  title: string;
  description: string[];
  role: string;
  generator: () => Promise<FormDef>;
}) => {
  const router = useRouter();
  const params = useSearchParams();
  const invite = params.get("invite");

  const handleSubmit = async (captchaToken: string, data: Record<string, string | File>) => {
    if (!!invite) {
      data.invite = invite;
    }

    // Upload attached files straight from the browser to S3, then replace each file with the
    // public URL the registration should store.
    for (const [name, value] of Object.entries(data)) {
      if (typeof value === "string") {
        continue;
      }

      if (!value.name.endsWith(".pdf")) {
        return "Attached files must be in PDF format.";
      }

      if (!(await uploadFile(value))) {
        return "Could not upload your attached file. Please try again.";
      }

      // Attachment links should not be stored in the data, since they are prone to breaking.
      delete data[name];
    }

    const error = await submitForm(captchaToken, data as Record<string, string>, role);
    if (error) {
      return error;
    }

    router.push(invite ? "/" : "/register-success");
  };

  return (
    <>
      <div className="md:p-12 mx-auto">
        <Card className="rounded-none! md:rounded-xl! max-w-5xl">
          <CardContent>
            <VStack
              grow
              justify="center"
              align="center"
              className="text-center"
              gap={24}
            >
              <VStack align="center">
                <Image
                  unoptimized
                  src="/images/YPCEP_LOGO.png"
                  alt="YPCEP Logo"
                  width={100}
                  height={100}
                />
                <span>Young Professionals Career Engagement Program</span>
                <h1 data-testid="registration-form-title">{title}</h1>
              </VStack>

              <VStack gap={16}>
                {description.map((p: string) => (
                  <p
                    className="max-w-200 text-left text-sm"
                    key={p}
                  >
                    {p}
                  </p>
                ))}
              </VStack>

              <HStack
                align="center"
                gap={12}
              >
                <div>
                  <Info size={18} />
                </div>
                <small className="max-w-140 text-left">
                  Your responses on this form will be saved until you submit, even if you leave the page. However,
                  uploaded files will have to be reattached when you return.
                </small>
              </HStack>

              {invite && (
                <HStack
                  align="center"
                  justify="center"
                  gap={12}
                  className="text-accent"
                >
                  <div>
                    <Mail size={24} />
                  </div>
                  <span className="max-w-140 text-left font-medium">
                    You have been invited to manage a program participant. After completing this form, you will be able
                    to view and manage their registration after approval.
                  </span>
                </HStack>
              )}

              <StatefulForm
                generator={generator}
                action={handleSubmit}
                storageKey={`registration_form_${role}`}
              />
            </VStack>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

const YPRegistrationForm = () => {
  return (
    <>
      <RegistrationForm
        {...{
          title: "Young Professionals Registration Form",
          description: [
            "The Young Professionals Career Engagement Program is divided into two sub-programs. Please consider which of these programs you would like to participate in:",
            "Introduction to a Professional Program – Open to all individuals ages 16-35 who have an interest in pursuing an education or a career in a chosen field or vocation. This program utilizes a network of successful professionals that are willing to provide you with an introduction to that profession and summarize the education and skills required to be successful in that profession. These professionals are willing to provide you with an introduction to that profession and summarize the education and skills required to be successful in that profession. You will be connected with a professional in your career field of interest. You will schedule an in-person informational interview with the professional. Please enter your information in the registration form below.",
            "Young Professionals Career Coaching Program – A formal coaching relationship utilizing the assistance of trained Career Coaches who are experienced professionals working in a variety of professional and vocational occupations. You will be paired with a Career Coach who will provide one-on-one coaching to help you to jumpstart a successful career. Formal coaching is available only to those Young Professionals who have registered and met the requirements of the program. You must be at least a junior in college or have successfully completed the majority of your vocational educational training. The purpose of this program is to (1) teach you job search skills training in group and one-on-one settings (2) prepare you for job or informational interviews and (3) connect you with professionals in your career field of interest. Type in your thoughts in the short essay section of the registration form below."
          ],
          role: "youngprofessional",
          generator: generateYPForm
        }}
      />
    </>
  );
};

const CoachRegistrationForm = () => {
  return (
    <>
      <RegistrationForm
        {...{
          title: "Coaches/Mentors Registration Form",
          description: [
            "Coaches work with individuals ages 16-35 helping them maximize their career preparation skills. Activities can include helping individuals select a career field of interest, assisting with resume and cover letter preparation, conducting mock informational and job interviews, and introducing them to mentors. Coaches can be industry agnostic.",
            "Mentors are industry-specific roles in which seasoned professionals share their career story and advice to young adults interested in exploring or jump-starting a career in that field.",
            "You can register as a Volunteer Career Coach, a Mentor or both. Coaching and mentoring can be done in-person or virtually for individuals or groups."
          ],
          role: "coach",
          generator: generateCoachForm
        }}
      />
    </>
  );
};
export { CoachRegistrationForm, YPRegistrationForm };
