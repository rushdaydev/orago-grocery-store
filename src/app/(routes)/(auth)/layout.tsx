const AuthProviderLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <main className="min-h-dvh flex items-center justify-center bg-background px-4 py-10">
      {children}
    </main>
  );
};

export default AuthProviderLayout;
