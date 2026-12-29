import { defineType, defineField } from "sanity";
import { adminLabelField, formatAdminTitle } from "./adminZh";

export const authorProfile = defineType({
  name: "authorProfile",
  title: "作者与技术审核人 (Authors & Technical Reviewers)",
  type: "document",
  fields: [
    adminLabelField(),
    defineField({
      name: "fullName",
      title: "姓名 (Full Name)",
      type: "string",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "role",
      title: "职位 / 技术角色 (5 语种，如 Senior Process Engineer)",
      type: "localizedString",
    }),
    defineField({
      name: "bio",
      title: "个人简介 (5 语种)",
      type: "localizedText",
    }),
    defineField({
      name: "avatar",
      title: "个人头像 (Profile Image)",
      type: "mediaImage",
    }),
    defineField({
      name: "expertise",
      title: "专业领域标签（如 Bag Cultivation, Sterilization, Automation）",
      type: "array",
      of: [{ type: "string" }],
    }),
  ],
  preview: {
    select: {
      zh: "adminLabelZh",
      name: "fullName",
      role: "role.en",
      media: "avatar",
    },
    prepare({ zh, name, role, media }) {
      return {
        title: formatAdminTitle(zh, name, "未命名作者"),
        subtitle: role || "Author / Reviewer",
        media,
      };
    },
  },
});
