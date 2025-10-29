package com.diagnofirm.patient

import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.ReactInstanceManager
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

    override fun getMainComponentName(): String {
        return "LISPatient" // 👈 must match your AppRegistry.registerComponent()
    }
    override fun createReactActivityDelegate(): ReactActivityDelegate {
        return DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(null)
        android.util.Log.d("MainActivity", "🚀 MainActivity onCreate() called")
    }

    // ✅ Correct back press handling for RN 0.79+
    override fun onBackPressed() {
        android.util.Log.d("MainActivity", "🔴 Android onBackPressed() called")
        val reactInstanceManager: ReactInstanceManager? = this.reactInstanceManager
        if (reactInstanceManager != null) {
            android.util.Log.d("MainActivity", "📱 ReactInstanceManager available, delegating to JS")
            try {
                reactInstanceManager.onBackPressed() // send event to JS first
                android.util.Log.d("MainActivity", "✅ Successfully delegated to JS")
            } catch (e: Exception) {
                android.util.Log.e("MainActivity", "❌ Error delegating to JS: ${e.message}")
                super.onBackPressed() // fallback to default behavior
            }
        } else {
            android.util.Log.d("MainActivity", "❌ ReactInstanceManager not available, using default behavior")
            super.onBackPressed() // fallback to default behavior
        }
    }
}
