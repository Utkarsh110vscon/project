import type { Dispatch, SetStateAction } from "react";

export type FAQItem = {
  _id: string;
  question: {
    en: string,
    hi?: string,
    bn?: string,
    mr?: string,
    de?: string,
    ru?: string
  },
  answer: {
    en: string,
    hi?: string,
    bn?: string,
    mr?: string,
    de?: string,
    ru?: string
  },
};

export type FormType = {
  answer: string,
  question: string,
}

export type PropListTypes = {
  faqs: FAQItem[],
  onEdit: (faq: { question: string, answer: string, _id: any }) => void,
  onDelete: (id: string) => void,
  selectedLanguage: string,
}

export type PropFormTypes = {
  onSubmit: (data: any) => void,
  onClose: () => void,
  initialData: any,
  btnLoading: boolean,
  setFaqs: Dispatch<SetStateAction<FAQItem[]>>
}

export type FaqType = {
  _id: string,
  user_id: number,
  question: {
    en: string,
    hi?: string,
    bn?: string,
    mr?: string,
    de?: string,
    ru?: string
  },
  answer: {
    en: string,
    hi?: string,
    bn?: string,
    mr?: string,
    de?: string,
    ru?: string
  },
}