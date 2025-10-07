package com.diagnofirm.patient;

import com.facebook.react.ReactActivity;
import com.facebook.react.ReactActivityDelegate;
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint;
import com.facebook.react.defaults.DefaultReactActivityDelegate;
import android.os.Bundle;
import android.os.Handler;
import android.widget.Toast;
import android.content.Intent; // <--- import 
import android.content.res.Configuration; // <--- import 


public class MainActivity extends ReactActivity {

  boolean isBackPressed = false;

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  @Override
  protected String getMainComponentName() {
    return "LISPatient";
  }


  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(null);
  }

  @Override
  public void invokeDefaultOnBackPressed() {
    if (isBackPressed) {
      System.exit(0);
      return;
    } else {
      isBackPressed = true;
      Toast.makeText(this,"Tap once again to exit",Toast.LENGTH_LONG).show();
      
      new Handler().postDelayed(new Runnable() {

        @Override
        public void run() {
          isBackPressed = false;
        }
      }, 3000);
    }
  } 

  /**
   * Returns the instance of the {@link ReactActivityDelegate}. Here we use a util class {@link
   * DefaultReactActivityDelegate} which allows you to easily enable Fabric and Concurrent React
   * (aka React 18) with two boolean flags.
   */
  @Override
  protected ReactActivityDelegate createReactActivityDelegate() {
    return new DefaultReactActivityDelegate(
        this,
        getMainComponentName(),
        // If you opted-in for the New Architecture, we enable the Fabric Renderer.
        DefaultNewArchitectureEntryPoint.getFabricEnabled());
  }

  @Override
  public void onConfigurationChanged(Configuration newConfig) {
    super.onConfigurationChanged(newConfig);
    Intent intent = new Intent("onConfigurationChanged");
    intent.putExtra("newConfig", newConfig);
    this.sendBroadcast(intent);
  }

}
