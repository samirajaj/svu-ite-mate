// Development and the disposable CI emulator keep the separate preview ID.
module.exports = ({ config }) => {
  if (process.env.SVU_ANDROID_RELEASE !== "1") return config;
  return {
    ...config,
    android: {
      ...config.android,
      package: "me.samirajaj.svuitemate",
      versionCode: 2,
      blockedPermissions: [
        ...config.android.blockedPermissions,
        "android.permission.INTERNET",
        "android.permission.ACCESS_NETWORK_STATE",
      ],
    },
  };
};
