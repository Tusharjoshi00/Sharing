export const MESSAGE_TEMPLATES = [
    {
        id: 1,
        title: "General Message",
        templateId: "1207161475285294256",
        senderId: "SCHERP",
        variableCount: 2,
        content: "{#var#} Regards {#var#} MITTSURE TECHNOLOGIES LLP"
    },
    {
        id: 2,
        title: "Student Birthday",
        templateId: "1207162608553275057",
        senderId: "SCHERP",
        variableCount: 2,
        content: "Dear Student, Wish You A Very Happy Birthday. May Life Lead You To Great Happiness, And Success. Enjoy Your Day!! Thanks, {#var#}{#var#} - MITTSURE"
    },
    {
        id: 3,
        title: "Happy Birthday",
        templateId: "1207161822814705493",
        senderId: "SCHERP",
        variableCount: 1,
        content: "Dear Student, Wishing You All Great Things In Life, Hope This Day Will Bring You An Extra Share Of All That Makes You Happiest. Happy Birthday!! Thanks, {#var#}"
    },
    {
        id: 4,
        title: "Student Absent",
        templateId: "1207162608598046877",
        senderId: "SCHERP",
        variableCount: 4,
        content: "Dear Parent, Your Ward {#var#} is absent on date:{#var#} from school. Regards, {#var#}{#var#} - MITTSURE"
    },
    {
        id: 5,
        title: "OTP Verification",
        templateId: "1207161838724754668",
        senderId: "SCHERP",
        variableCount: 1,
        content: "{#var#} is your OTP. OTP is confidential. For security reasons, DO NOT share this OTP with anyone."
    },
    {
        id: 6,
        title: "Login Credentials",
        templateId: "1207162608636907604",
        senderId: "SCHERP",
        variableCount: 2,
        content: "Dear User, Your ID: {#var#} and Password: {#var#} for login. Regards, MITTSURE"
    },
    {
        id: 7,
        title: "Registration Fee",
        templateId: "1207161838740520297",
        senderId: "SCHERP",
        variableCount: 2,
        content: "Dear parent, {#var#} has been submitted for {#var#} as registration fee. Regards, MITTSURE"
    },
    {
        id: 8,
        title: "Late Notice",
        templateId: "1207161838753265775",
        senderId: "SCHERP",
        variableCount: 4,
        content: "Dear Parent, your ward {#var#} of class {#var#} has not reached school till {#var#}. If already in school please ignore. Regards, {#var#}."
    },
    {
        id: 9,
        title: "Attendance Present",
        templateId: "1207162608681140306",
        senderId: "SCHERP",
        variableCount: 4,
        content: "Dear Parent, Your Ward {#var#} is present on date:{#var#} from school. Regards, {#var#}{#var#} - MITTSURE"
    },
    {
        id: 10,
        title: "Holiday Notice",
        templateId: "1207161838779956461",
        senderId: "SCHERP",
        variableCount: 3,
        content: "Dear Parent, School will remain closed on {#var#} on account of {#var#}. School will reopen on {#var#}. Regards, MITTSURE"
    },
    {
        id: 11,
        title: "Fee Due Remainder",
        templateId: "1207162608719234839",
        senderId: "SCHERP",
        variableCount: 1,
        content: "Dear Parent, Fee for the month of {#var#} is due. Kindly pay to avoid late fee. Regards, MITTSURE"
    },
    {
        id: 12,
        title: "PTM Notice",
        templateId: "1207161838805298816",
        senderId: "SCHERP",
        variableCount: 3,
        content: "Dear Parent, Parent Teacher Meeting will be held on {#var#}. Timing will be {#var#} to {#var#}. Regards, MITTSURE"
    },
    {
        id: 13,
        title: "Late Arrival",
        templateId: "1207162608759570997",
        senderId: "SCHERP",
        variableCount: 4,
        content: "Dear Parent, Your Ward {#var#} is late on date:{#var#} from school. Regards, {#var#}{#var#} - MITTSURE"
    },
    {
        id: 14,
        title: "Verification Code",
        templateId: "1207161838827764836",
        senderId: "SCHERP",
        variableCount: 1,
        content: "Dear User, {#var#} is your Verification Code for Registration. Regards, MITTSURE"
    },
    {
        id: 15,
        title: "Leave School",
        templateId: "1207161838840243176",
        senderId: "SCHERP",
        variableCount: 3,
        content: "Dear Parent, your ward {#var#} of class {#var#} left the school at {#var#}. Regards, MITTSURE"
    },
    {
        id: 16,
        title: "Test Submission",
        templateId: "1207162608803126780",
        senderId: "SCHERP",
        variableCount: 1,
        content: "Dear Student, You have successfully submitted your test: {#var#}. Well done! Regards, MITTSURE"
    },
    {
        id: 31,
        title: "Fee Receipt (Reg)",
        templateId: "1207163013328470550",
        senderId: "SCHERP",
        variableCount: 2,
        content: "Dear parent, {#var#} has been submitted for {#var#} as registration fee. Thanks, MITTSURE"
    },
    {
        id: 32,
        title: "Fee Receipt (Monthly)",
        templateId: "1207163013353457007",
        senderId: "SCHERP",
        variableCount: 2,
        content: "Dear Parent, {#var#} has been submitted for {#var#} as monthly fee. Thanks, MITTSURE"
    },
    {
        id: 37,
        title: "Mittlearn Login",
        templateId: "1207163013481230623",
        senderId: "SCHERP",
        variableCount: 2,
        content: "Dear User, Your ID: {#var#} and Password: {#var#} for mittlearn app. Thanks, MITTSURE"
    },
    {
        id: 38,
        title: "Mittstore Login",
        templateId: "1207163013506456093",
        senderId: "SCHERP",
        variableCount: 2,
        content: "Dear User, Your ID: {#var#} and Password: {#var#} for mittstore app. Thanks, MITTSURE"
    },
    {
        id: 39,
        title: "Portal Login",
        templateId: "1207163013532230752",
        senderId: "SCHERP",
        variableCount: 2,
        content: "Dear User, Your ID: {#var#} and Password: {#var#} for SCHERP portal. Thanks, MITTSURE"
    }
];

export const SMART_VARIABLES = {
    "[STUDENT_NAME]": (s) => `${s.firstName || 'Student'} ${s.lastName || ''}`.trim(),
    "[CLASS]": (s) => s.className || "N/A",
    "[DATE]": () => new Date().toLocaleDateString('en-GB'),
    "[FATHER_NAME]": (s) => s.fatherName || "Parent",
};
