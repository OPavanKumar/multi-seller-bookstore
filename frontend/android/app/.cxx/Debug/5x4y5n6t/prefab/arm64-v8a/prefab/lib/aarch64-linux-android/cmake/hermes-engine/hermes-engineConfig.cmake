if(NOT TARGET hermes-engine::libhermes)
add_library(hermes-engine::libhermes SHARED IMPORTED)
set_target_properties(hermes-engine::libhermes PROPERTIES
    IMPORTED_LOCATION "C:/Users/olvpa/.gradle/caches/8.14.3/transforms/1bdf933b5f6b3f1783f928e89b7d9abf/transformed/jetified-hermes-android-0.81.4-debug/prefab/modules/libhermes/libs/android.arm64-v8a/libhermes.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/olvpa/.gradle/caches/8.14.3/transforms/1bdf933b5f6b3f1783f928e89b7d9abf/transformed/jetified-hermes-android-0.81.4-debug/prefab/modules/libhermes/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

