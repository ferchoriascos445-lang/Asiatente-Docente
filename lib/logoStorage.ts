export const saveLogo = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      localStorage.setItem('institution_logo', base64);
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const getLogo = (): string | null => {
  return localStorage.getItem('institution_logo');
};

export const deleteLogo = () => {
  localStorage.removeItem('institution_logo');
};