export class RoleModel {
    system: string;
    role: string;

    constructor(
        system?: string,
        role?: string
    ) {
        this.system = system ?? "";
        this.role = role ?? "";
    }

    fromJson(json: any): RoleModel {
        const model = new RoleModel();

        model.system = json?.system ?? "";
        model.role = this.toUppercase(json?.role ?? "");

        return model;
    }

    private toUppercase(text: string | undefined) {
        if (!text || !text.length) {
            return "";
        }

        return text?.toUpperCase();
    }
}